'use client';

import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { CircleMarker, MapContainer, Popup, TileLayer, Tooltip, ZoomControl } from 'react-leaflet';
import { CloudRain, CloudSnow, Cloudy, Droplets, Gauge, MapPinned, Play, Radio, Wind, Thermometer, TriangleAlert } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import { useApp } from '@/components/providers/app-provider';
import { getCountryBySlug } from '@/data/countries';
import { observationToPlace } from '@/lib/place';
import { cn, formatTemp, slugify } from '@/lib/utils';
import type { GlobalObservation, MapLayer, RadarData, WeatherAlert } from '@/types';

const LAYERS: Array<{ key: MapLayer; icon: typeof Thermometer; color: string }> = [
  { key: 'temperature', icon: Thermometer, color: '#f97316' },
  { key: 'precipitation', icon: CloudRain, color: '#38bdf8' },
  { key: 'wind', icon: Wind, color: '#a78bfa' },
  { key: 'cloud', icon: Cloudy, color: '#94a3b8' },
  { key: 'humidity', icon: Droplets, color: '#2dd4bf' },
  { key: 'pressure', icon: Gauge, color: '#fbbf24' },
  { key: 'snow', icon: CloudSnow, color: '#e0f2fe' },
  { key: 'alerts', icon: TriangleAlert, color: '#f87171' },
];

function colorForLayer(layer: MapLayer, observation: GlobalObservation) {
  switch (layer) {
    case 'temperature': {
      const t = observation.temperature;
      if (t >= 38) return '#ef4444';
      if (t >= 28) return '#fb923c';
      if (t >= 18) return '#facc15';
      if (t >= 8) return '#4ade80';
      if (t >= 0) return '#67e8f9';
      if (t >= -15) return '#38bdf8';
      return '#818cf8';
    }
    case 'precipitation': return observation.precipitation > 5 ? '#1d4ed8' : observation.precipitation > 0 ? '#38bdf8' : '#475569';
    case 'wind': return observation.windSpeed > 50 ? '#c084fc' : observation.windSpeed > 25 ? '#a78bfa' : '#64748b';
    case 'cloud': return observation.cloudCover > 70 ? '#cbd5e1' : observation.cloudCover > 35 ? '#94a3b8' : '#475569';
    case 'humidity': return observation.humidity > 75 ? '#14b8a6' : observation.humidity > 45 ? '#5eead4' : '#64748b';
    case 'pressure': return observation.pressure > 1025 ? '#f59e0b' : observation.pressure < 1000 ? '#3b82f6' : '#a3a3a3';
    case 'snow': return (observation.snowfallSum ?? 0) > 0 || observation.temperature < 0 ? '#e0f2fe' : '#475569';
    default: return '#f87171';
  }
}

function valueForLayer(layer: MapLayer, observation: GlobalObservation) {
  switch (layer) {
    case 'temperature': return `${Math.round(observation.temperature)}°`;
    case 'precipitation': return `${observation.precipitation.toFixed(1)} mm`;
    case 'wind': return `${Math.round(observation.windSpeed)} km/h`;
    case 'cloud': return `${Math.round(observation.cloudCover)}%`;
    case 'humidity': return `${Math.round(observation.humidity)}%`;
    case 'pressure': return `${Math.round(observation.pressure)} hPa`;
    case 'snow': return `${(observation.snowfallSum ?? 0).toFixed(1)} cm`;
    default: return '';
  }
}

function radiusForLayer(layer: MapLayer, observation: GlobalObservation) {
  switch (layer) {
    case 'temperature': return 5 + Math.min(9, Math.abs(observation.temperature) / 6);
    case 'precipitation': return 5 + Math.min(9, observation.precipitation * 1.6);
    case 'wind': return 5 + Math.min(9, observation.windSpeed / 8);
    case 'cloud': return 4 + observation.cloudCover / 12;
    case 'humidity': return 4 + observation.humidity / 12;
    case 'pressure': return 5 + Math.min(8, Math.abs(observation.pressure - 1013) / 4);
    case 'snow': return 5 + Math.min(8, observation.snowfallSum ?? 0);
    default: return 6;
  }
}

export function WeatherMap({
  observations,
  alerts = [],
  radar,
  compact = false,
}: {
  observations: GlobalObservation[];
  alerts?: WeatherAlert[];
  radar?: RadarData | null;
  compact?: boolean;
}) {
  const t = useTranslations('map');
  const router = useRouter();
  const pathname = usePathname();
  const { locale, selectPlace, setCountryTheme, setLocale, unit } = useApp();
  const [layer, setLayer] = useState<MapLayer>('temperature');
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing || !radar?.frames.length) return;
    const timer = window.setInterval(() => {
      setFrame((value) => (value + 1) % (radar.frames.length || 1));
    }, 800);
    return () => window.clearInterval(timer);
  }, [playing, radar]);

  const activeRadarFrame = radar?.frames[Math.min(frame, Math.max(0, (radar?.frames.length ?? 1) - 1))];
  const activeRadar = activeRadarFrame?.url;
  const alertPoints = useMemo(() => alerts.filter((alert) => alert.latitude != null && alert.longitude != null), [alerts]);

  const openCity = (observation: GlobalObservation) => {
    if (pathname === '/') {
      selectPlace(observationToPlace(observation), { navigate: false });
      return;
    }
    const country = getCountryBySlug(observation.countrySlug);
    if (country) { setCountryTheme(country.slug); setLocale(country.locale, { auto: true }); }
    router.push(`/weather/${observation.countrySlug}/${slugify(observation.name)}`);
  };

  return (
    <div className={cn('glass overflow-hidden rounded-2xl', compact ? 'h-[430px]' : 'h-[620px]')}>
      <div className="flex flex-col gap-3 border-b border-line/12 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={t('layers')}>
          {LAYERS.map(({ key, icon: Icon, color }) => (
            <button
              key={key}
              role="tab"
              aria-selected={layer === key}
              onClick={() => setLayer(key)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-all',
                layer === key ? 'border-accent/50 bg-accent/15 text-ink' : 'border-line/12 text-muted hover:text-ink',
              )}
            >
              <Icon className="h-3.5 w-3.5" style={{ color }} />
              <span className="hidden sm:inline">{t(key)}</span>
            </button>
          ))}
        </div>
        {radar && radar.frames.length > 0 && (
          <div className="flex items-center gap-2 rounded-xl border border-line/12 bg-panel/40 px-2.5 py-1.5">
            <button
              onClick={() => setPlaying((value) => !value)}
              className="text-accent disabled:opacity-40"
              disabled={radar.frames.length < 2}
              aria-label={playing ? 'Pause radar' : 'Play radar'}
            >
              <Play className={cn('h-3.5 w-3.5', playing && 'animate-pulse')} />
            </button>
            <Radio className="h-3.5 w-3.5 text-red-400" />
            <span className="whitespace-nowrap text-[10px] font-semibold text-muted">{t('radar')}</span>
            <input
              type="range"
              min={0}
              max={radar.frames.length - 1}
              value={frame}
              onChange={(event) => setFrame(Number(event.target.value))}
              className="h-1 w-20 accent-[color:var(--accent)] sm:w-28"
              aria-label="Radar frame"
            />
            <span className="font-mono text-[10px] text-accent">
              {activeRadarFrame?.time
                ? new Date(activeRadarFrame.time).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
                : '—'}
            </span>
          </div>
        )}
      </div>

      <MapContainer
        center={[22, 8]}
        zoom={2}
        minZoom={2}
        maxZoom={11}
        scrollWheelZoom
        worldCopyJump
        zoomControl={false}
        className="h-[calc(100%-57px)] w-full"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          maxZoom={19}
        />
        {activeRadar && (
          <TileLayer key={activeRadar} url={activeRadar} opacity={0.55} attribution="Radar: RainViewer" />
        )}
        <ZoomControl position="bottomright" />

        {layer !== 'alerts' && observations.map((observation) => (
          <CircleMarker
            key={observation.id}
            center={[observation.latitude, observation.longitude]}
            radius={radiusForLayer(layer, observation)}
            pathOptions={{
              color: colorForLayer(layer, observation),
              fillColor: colorForLayer(layer, observation),
              fillOpacity: 0.55,
              weight: 1.4,
            }}
            eventHandlers={{ click: () => openCity(observation) }}
          >
            <Tooltip direction="top" offset={[0, -6]} opacity={1}>
              <div className="text-xs">
                <strong>{observation.flag} {observation.name}</strong>, {observation.country}<br />
                {t(layer)}: <strong>{valueForLayer(layer, observation)}</strong><br />
                {formatTemp(observation.temperature, unit)} · {Math.round(observation.humidity)}% RH
              </div>
            </Tooltip>
            <Popup>
              <div className="min-w-[160px] text-xs">
                <p className="font-bold">{observation.flag} {observation.name}</p>
                <p className="text-slate-500">{observation.country}</p>
                <p className="mt-1">{formatTemp(observation.temperature, unit)} · {valueForLayer(layer, observation)}</p>
                <button
                  onClick={() => openCity(observation)}
                  className="mt-2 rounded-md bg-accent px-2 py-1 text-[11px] font-bold text-slate-950"
                >
                  {t('zoomHint')}
                </button>
              </div>
            </Popup>
          </CircleMarker>
        ))}

        {layer === 'alerts' && alertPoints.map((alert) => (
          <CircleMarker
            key={alert.id}
            center={[alert.latitude as number, alert.longitude as number]}
            radius={8}
            pathOptions={{ color: '#f87171', fillColor: alert.severity === 'Extreme' ? '#dc2626' : '#f97316', fillOpacity: 0.7, weight: 2 }}
          >
            <Tooltip direction="top">
              <div className="max-w-[200px] text-xs"><strong>{alert.event}</strong><br />{alert.area}</div>
            </Tooltip>
          </CircleMarker>
        ))}
      </MapContainer>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/12 px-3 py-2 text-[10px] text-muted">
        <span className="inline-flex items-center gap-1.5"><MapPinned className="h-3 w-3 text-accent" /> {observations.length} {t('modelNote')}</span>
        <span>{t('radarNote')}</span>
      </div>
    </div>
  );
}
