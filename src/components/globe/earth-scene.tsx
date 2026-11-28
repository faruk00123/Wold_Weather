'use client';

import { Component, Suspense, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { feature } from 'topojson-client';
import { COUNTRY_DOTS } from '@/data/countries';
import { cn } from '@/lib/utils';

const DAY_TEXTURE = 'https://cdn.jsdelivr.net/npm/three-globe@2.45.0/example/img/earth-blue-marble.jpg';
const CLOUD_TEXTURE = 'https://threejs.org/examples/textures/planets/earth_clouds_1024.png';
const BOUNDARIES_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

export interface GlobePoint {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  temperature: number;
  country: string;
  countrySlug: string;
  flag: string;
}

export interface GlobeSelection {
  kind: 'city' | 'country';
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  countrySlug: string;
  temperature?: number;
  flag?: string;
  nativeLocale?: string;
}

export interface GlobeControlState {
  zoom: { direction: 'in' | 'out' | 'reset'; token: number };
  autoRotate: boolean;
}

function latLonToVector3(latitude: number, longitude: number, radius: number) {
  const phi = (90 - latitude) * (Math.PI / 180);
  const theta = (longitude + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

/** Approximate subsolar point from UTC time, used to light the day/night terminator. */
function solarPosition(date = new Date()): [number, number, number] {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const day = Math.floor((date.getTime() - start) / 86_400_000);
  const declination = 23.44 * Math.sin((2 * Math.PI * (284 + day)) / 365);
  const hours = date.getUTCHours() + date.getUTCMinutes() / 60;
  const longitude = 15 * (12 - hours);
  const vector = latLonToVector3(declination, longitude, 6);
  return [vector.x, vector.y, vector.z];
}

function temperatureColor(temp: number) {
  const stops: Array<[number, string]> = [
    [-40, '#6366f1'], [-20, '#38bdf8'], [0, '#67e8f9'], [12, '#4ade80'],
    [24, '#facc15'], [32, '#fb923c'], [42, '#ef4444'],
  ];
  for (let i = 0; i < stops.length - 1; i += 1) {
    const current = stops[i] as [number, string];
    const next = stops[i + 1] as [number, string];
    if (temp >= current[0] && temp <= next[0]) {
      const ratio = (temp - current[0]) / (next[0] - current[0]);
      return new THREE.Color(current[1]).lerp(new THREE.Color(next[1]), ratio);
    }
  }
  return new THREE.Color(temp < -40 ? '#6366f1' : '#ef4444');
}

function Atmosphere({ color }: { color: string }) {
  const uniforms = useMemo(() => ({ glowColor: { value: new THREE.Color(color) } }), [color]);
  return (
    <mesh scale={1.16}>
      <sphereGeometry args={[2, 48, 48]} />
      <shaderMaterial
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.BackSide}
        vertexShader={`varying vec3 vNormal;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`}
        fragmentShader={`uniform vec3 glowColor;
          varying vec3 vNormal;
          void main() {
            float intensity = pow(0.64 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.0);
            gl_FragColor = vec4(glowColor, 1.0) * intensity;
          }`}
      />
    </mesh>
  );
}

function CountryBoundaries({ color }: { color: string }) {
  const geometry = useMemo(() => new THREE.BufferGeometry(), []);

  useEffect(() => {
    let cancelled = false;
    const appendRing = (ring: number[][], positions: number[]) => {
      for (let i = 0; i < ring.length - 1; i += 1) {
        const a = ring[i];
        const b = ring[i + 1];
        if (!a || !b) continue;
        const p1 = latLonToVector3(a[1] ?? 0, a[0] ?? 0, 2.006);
        const p2 = latLonToVector3(b[1] ?? 0, b[0] ?? 0, 2.006);
        positions.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
      }
    };

    // Boundaries are fetched progressively so textures and markers render first.
    fetch(BOUNDARIES_URL)
      .then((response) => response.json())
      .then((topology) => {
        if (cancelled) return;
        const objects = (topology as { objects?: { countries?: unknown } }).objects;
        if (!objects?.countries) return;
        const collection = feature(topology as never, objects.countries as never) as unknown as {
          features: Array<{ geometry?: { type?: string; coordinates?: unknown } }>;
        };
        const positions: number[] = [];
        collection.features.forEach(({ geometry: shape }) => {
          if (shape?.type === 'Polygon') appendRing((shape.coordinates as number[][][])[0] ?? [], positions);
          if (shape?.type === 'MultiPolygon') {
            (shape.coordinates as number[][][][]).forEach((polygon) => appendRing(polygon[0] ?? [], positions));
          }
        });
        if (positions.length) {
          geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
          geometry.computeBoundingSphere();
        }
      })
      .catch(() => { /* boundary overlay is optional */ });

    return () => { cancelled = true; geometry.dispose(); };
  }, [geometry]);

  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial color={color} transparent opacity={0.26} depthWrite={false} />
    </lineSegments>
  );
}

function EarthGlobe({ accent, points, selection, focus, onSelect, reduceMotion, controls, hoverPaused }: {
  accent: string;
  points: GlobePoint[];
  selection: GlobeSelection | null;
  focus: GlobeSelection | null;
  onSelect: (selection: GlobeSelection) => void;
  reduceMotion: boolean;
  controls?: GlobeControlState;
  hoverPaused: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const [day, clouds] = useLoader(THREE.TextureLoader, [DAY_TEXTURE, CLOUD_TEXTURE]);
  const [hovered, setHovered] = useState<string | null>(null);
  const { camera } = useThree();
  const cameraTarget = focus ?? selection;
  const [sun, setSun] = useState<[number, number, number]>(() => solarPosition());
  const rotating = (controls?.autoRotate ?? true) && !hoverPaused && !reduceMotion;

  /* Keep the illuminated hemisphere aligned with real UTC time. */
  useEffect(() => {
    const timer = window.setInterval(() => setSun(solarPosition()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  /* Dashboard zoom controls work through the shared camera instead of a private controls ref. */
  useEffect(() => {
    if (!controls?.zoom.token) return;
    if (controls.zoom.direction === 'reset') {
      camera.position.set(0, 0.3, 6.2);
    } else {
      const factor = controls.zoom.direction === 'in' ? 0.78 : 1.28;
      const distance = Math.min(8, Math.max(3.1, camera.position.length() * factor));
      camera.position.setLength(distance);
    }
    camera.updateProjectionMatrix();
  }, [camera, controls?.zoom.direction, controls?.zoom.token]);

  useFrame((_, delta) => {
    if (!group.current) return;
    if (rotating && !cameraTarget) group.current.rotation.y += delta * 0.035;
    if (!cameraTarget) return;
    const azimuth = Math.atan2(camera.position.x, camera.position.z);
    const targetY = azimuth - Math.PI / 2 - (cameraTarget.longitude * Math.PI) / 180;
    const targetX = (cameraTarget.latitude * Math.PI) / 180;
    const shortest = (target: number, current: number) => {
      const difference = ((target - current + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      return current + difference * Math.min(1, delta * 2.2);
    };
    group.current.rotation.y = shortest(targetY, group.current.rotation.y);
    group.current.rotation.x += (targetX - group.current.rotation.x) * Math.min(1, delta * 2.2);
  });

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : '';
    return () => { document.body.style.cursor = ''; };
  }, [hovered]);

  const countryMarkers = COUNTRY_DOTS;
  const selectedCity = selection?.kind === 'city' ? selection : null;
  const hoveredPoint = points.find((point) => point.id === hovered);
  const hoveredCountry = hovered?.startsWith('country-')
    ? countryMarkers.find((country) => `country-${country.slug}` === hovered)
    : undefined;

  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight position={sun} intensity={2.5} color="#ffffff" />
      <pointLight position={[-4, -2, -3]} intensity={0.7} color={accent} />

      <group ref={group}>
        <mesh>
          <sphereGeometry args={[2, 96, 96]} />
          <meshStandardMaterial map={day} roughness={0.92} metalness={0.04} />
        </mesh>
        <mesh scale={1.008}>
          <sphereGeometry args={[2, 72, 72]} />
          <meshStandardMaterial map={clouds} transparent opacity={0.24} depthWrite={false} blending={THREE.NormalBlending} />
        </mesh>
        <Atmosphere color={accent} />
        <CountryBoundaries color={accent} />

        {countryMarkers.map((country) => {
          const position = latLonToVector3(country.latitude, country.longitude, 2.02);
          const isSelected = selection?.kind === 'country' && selection.id === country.slug;
          const isHovered = hovered === `country-${country.slug}`;
          return (
            <group key={country.slug} position={position}>
              <mesh
                onClick={(event) => {
                  event.stopPropagation();
                  onSelect({
                    kind: 'country', id: country.slug, name: country.name,
                    latitude: country.latitude, longitude: country.longitude,
                    countrySlug: country.slug, flag: country.iso2,
                    nativeLocale: country.locale,
                  });
                }}
                onPointerOver={(event) => { event.stopPropagation(); setHovered(`country-${country.slug}`); }}
                onPointerOut={() => setHovered(null)}
              >
                <sphereGeometry args={[isSelected ? 0.035 : isHovered ? 0.026 : 0.016, 10, 10]} />
                <meshBasicMaterial
                  color={isSelected ? '#ffffff' : accent}
                  transparent
                  opacity={isSelected || isHovered ? 1 : 0.75}
                />
              </mesh>
              {(isSelected || isHovered) && (
                <mesh>
                  <ringGeometry args={[0.05, 0.065, 32]} />
                  <meshBasicMaterial color={accent} side={THREE.DoubleSide} transparent opacity={isSelected ? 0.9 : 0.55} />
                </mesh>
              )}
            </group>
          );
        })}

        {points.map((point) => {
          const position = latLonToVector3(point.latitude, point.longitude, 2.035);
          const isSelected = selectedCity?.id === point.id;
          return (
            <group key={point.id} position={position}>
              <mesh
                onClick={(event) => {
                  event.stopPropagation();
                  onSelect({
                    kind: 'city', id: point.id, name: point.name,
                    latitude: point.latitude, longitude: point.longitude,
                    countrySlug: point.countrySlug, temperature: point.temperature, flag: point.flag,
                  });
                }}
                onPointerOver={(event) => { event.stopPropagation(); setHovered(point.id); }}
                onPointerOut={() => setHovered(null)}
              >
                <sphereGeometry args={[isSelected ? 0.045 : 0.025, 12, 12]} />
                <meshBasicMaterial color={temperatureColor(point.temperature)} />
              </mesh>
              <mesh>
                <sphereGeometry args={[0.042, 10, 10]} />
                <meshBasicMaterial
                  color={temperatureColor(point.temperature)}
                  transparent
                  opacity={hovered === point.id || isSelected ? 0.35 : 0.12}
                  depthWrite={false}
                />
              </mesh>
            </group>
          );
        })}

        {(hoveredPoint || hoveredCountry || selectedCity) && (() => {
          const point = (hoveredPoint ?? hoveredCountry ?? selectedCity) as {
            name: string; latitude: number; longitude: number; temperature?: number;
          };
          const labelPosition = latLonToVector3(point.latitude, point.longitude, 2.22);
          return (
            <Html position={labelPosition} center distanceFactor={7} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
              <div className="whitespace-nowrap rounded-full border border-accent/50 bg-panel/95 px-3 py-1.5 text-[11px] font-bold text-ink shadow-2xl backdrop-blur-md">
                {point.name}
                {point.temperature != null && (
                  <span className="ms-1.5 text-accent">{Math.round(point.temperature)}°</span>
                )}
              </div>
            </Html>
          );
        })()}
      </group>

      <OrbitControls
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        minDistance={3.1}
        maxDistance={8}
        rotateSpeed={0.55}
        zoomSpeed={0.7}
        autoRotate={rotating && !cameraTarget}
        autoRotateSpeed={0.45}
        makeDefault
      />
    </>
  );
}

class GlobeBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) {
      return (
        <div className="grid h-full w-full place-items-center text-center text-sm text-muted">
          The 3D globe could not load on this device. Search or the map are available instead.
        </div>
      );
    }
    return this.props.children;
  }
}

export function EarthScene({
  points,
  selection,
  focus,
  onSelect,
  accent,
  className,
  controls,
  hoverPaused = false,
}: {
  points: GlobePoint[];
  selection: GlobeSelection | null;
  focus?: GlobeSelection | null;
  onSelect: (selection: GlobeSelection) => void;
  accent: string;
  className?: string;
  controls?: GlobeControlState;
  hoverPaused?: boolean;
}) {
  const subscribe = useCallback((onChange: () => void) => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  const reduceMotion = useSyncExternalStore(
    subscribe,
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false,
  );

  return (
    <div className={cn('h-full w-full', className)}>
      <GlobeBoundary>
        <Canvas
          camera={{ position: [0, 0.3, 6.2], fov: 42, near: 0.1, far: 100 }}
          dpr={[1, 1.6]}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          style={{ background: 'transparent' }}
        >
          <Suspense fallback={null}>
            <EarthGlobe
              accent={accent}
              points={points.slice(0, 70)}
              selection={selection}
              focus={focus ?? null}
              onSelect={onSelect}
              reduceMotion={reduceMotion}
              controls={controls}
              hoverPaused={hoverPaused}
            />
          </Suspense>
        </Canvas>
      </GlobeBoundary>
    </div>
  );
}
