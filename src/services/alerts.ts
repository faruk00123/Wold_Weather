import { z } from 'zod';
import { fetchJson, memoize } from '@/lib/http';
import { getGlobalDataset } from '@/services/global';
import { getCountryByIso2, slugifyCountry } from '@/data/countries';
import { weatherLabel } from '@/lib/weather-codes';
import type { WeatherAlert } from '@/types';

const NOAA_URL = 'https://api.weather.gov/alerts/active?status=actual&message_type=alert';

const noaaSchema = z.object({
  features: z.array(z.object({
    id: z.string().optional(),
    geometry: z.unknown().nullable().optional(),
    properties: z.object({
      event: z.string().nullish(),
      severity: z.string().nullish(),
      headline: z.string().nullish(),
      description: z.string().nullish(),
      areaDesc: z.string().nullish(),
      sent: z.string().nullish(),
      expires: z.string().nullish(),
      senderName: z.string().nullish(),
    }).passthrough(),
  }).passthrough()).optional(),
});

function centroid(geometry: unknown): { latitude: number; longitude: number } | null {
  if (!geometry || typeof geometry !== 'object') return null;
  const geo = geometry as { type?: string; coordinates?: unknown };
  if (geo.type !== 'Polygon' && geo.type !== 'MultiPolygon') return null;
  const ring = geo.type === 'Polygon'
    ? (geo.coordinates as unknown[][])?.[0]
    : ((geo.coordinates as unknown[][][])?.[0]?.[0]);
  if (!Array.isArray(ring)) return null;
  const points = ring.filter((point): point is number[] =>
    Array.isArray(point) && typeof point[0] === 'number' && typeof point[1] === 'number');
  if (!points.length) return null;
  const latitude = points.reduce((sum, point) => sum + (point[1] as number), 0) / points.length;
  const longitude = points.reduce((sum, point) => sum + (point[0] as number), 0) / points.length;
  return { latitude, longitude };
}

function normalizeSeverity(value: string | null | undefined): WeatherAlert['severity'] {
  const normalized = (value ?? '').toLowerCase();
  if (['extreme'].includes(normalized)) return 'Extreme';
  if (['severe', 'moderate'].includes(normalized)) return normalized === 'severe' ? 'Severe' : 'Moderate';
  if (['minor'].includes(normalized)) return 'Minor';
  return 'Unknown';
}

async function officialAlerts(): Promise<WeatherAlert[]> {
  try {
    const parsed = noaaSchema.safeParse(await fetchJson<unknown>(NOAA_URL, {
      revalidate: 300,
      timeoutMs: 9000,
      headers: { 'user-agent': 'Weatherverse/1.0 (open weather observatory)' },
    }));
    if (!parsed.success) return [];
    return (parsed.data.features ?? []).slice(0, 60).map((feature, index) => {
      const properties = feature.properties;
      const point = centroid(feature.geometry);
      return {
        id: `noaa-${feature.id ?? index}`,
        title: properties.headline || properties.event || 'Active weather alert',
        event: properties.event || 'Weather alert',
        severity: normalizeSeverity(properties.severity),
        area: properties.areaDesc || 'United States',
        country: 'United States',
        countryCode: 'US',
        latitude: point?.latitude ?? null,
        longitude: point?.longitude ?? null,
        starts: properties.sent ?? null,
        ends: properties.expires ?? null,
        description: (properties.description || '').slice(0, 900),
        source: properties.senderName || 'NOAA / National Weather Service',
        sourceUrl: NOAA_URL,
        official: true,
        kind: 'official' as const,
      } satisfies WeatherAlert;
    });
  } catch {
    return [];
  }
}

type Signal = Pick<WeatherAlert, 'event' | 'severity' | 'description'>;

function deriveSignal(alert: {
  precipitation: number; windSpeed: number; gusts: number; temperature: number;
  snowfallSum: number | null; weatherCode: number; pressure: number;
}): Signal | null {
  if (alert.precipitation >= 10) return {
    event: 'Heavy rainfall signal', severity: 'Severe',
    description: `Measured precipitation of ${alert.precipitation.toFixed(1)} mm/h exceeds the heavy-rain threshold.`,
  };
  if (alert.gusts >= 90 || alert.windSpeed >= 60) return {
    event: 'Severe wind signal', severity: 'Severe',
    description: `Sustained wind ${alert.windSpeed.toFixed(0)} km/h with gusts to ${alert.gusts.toFixed(0)} km/h.`,
  };
  if (weatherCodeGroupIsStorm(alert.weatherCode)) return {
    event: 'Thunderstorm signal', severity: 'Moderate',
    description: `Current condition reported as ${weatherLabel(alert.weatherCode)}.`,
  };
  if ((alert.snowfallSum ?? 0) >= 5) return {
    event: 'Heavy snowfall signal', severity: 'Moderate',
    description: `Daily snowfall total of ${(alert.snowfallSum ?? 0).toFixed(1)} cm exceeds the heavy-snow threshold.`,
  };
  if (alert.temperature >= 40) return {
    event: 'Extreme heat signal', severity: 'Severe',
    description: `Observed temperature of ${alert.temperature.toFixed(1)} °C.`,
  };
  if (alert.temperature <= -25) return {
    event: 'Extreme cold signal', severity: 'Severe',
    description: `Observed temperature of ${alert.temperature.toFixed(1)} °C.`,
  };
  if (alert.pressure <= 970) return {
    event: 'Very low pressure signal', severity: 'Moderate',
    description: `Pressure of ${alert.pressure.toFixed(0)} hPa is unusually low.`,
  };
  return null;
}

function weatherCodeGroupIsStorm(code: number) {
  return [95, 96, 99].includes(code);
}

function derivedAlerts(): WeatherAlert[] {
  const dataset = globalSnapshot;
  if (!dataset) return [];
  return dataset.observations.flatMap((observation) => {
    const signal = deriveSignal({
      precipitation: observation.precipitation,
      windSpeed: observation.windSpeed,
      gusts: observation.gusts,
      temperature: observation.temperature,
      snowfallSum: observation.snowfallSum,
      weatherCode: observation.weatherCode,
      pressure: observation.pressure,
    });
    if (!signal) return [];
    const country = getCountryByIso2(observation.countryCode);
    return [{
      id: `derived-${observation.id}-${slugifyCountry(signal.event)}`,
      title: `${signal.event} — ${observation.name}`,
      event: signal.event,
      severity: signal.severity,
      area: `${observation.name}, ${observation.country}`,
      country: observation.country,
      countryCode: observation.countryCode,
      latitude: observation.latitude,
      longitude: observation.longitude,
      starts: observation.localTime || null,
      ends: null,
      description: signal.description,
      source: 'Open-Meteo live readings (threshold-derived)',
      sourceUrl: 'https://open-meteo.com/en/docs',
      official: false,
      kind: 'derived' as const,
      ...(country ? { countrySlug: country.slug } : {}),
    } satisfies WeatherAlert];
  });
}

let globalSnapshot: Awaited<ReturnType<typeof getGlobalDataset>> | null = null;

export interface AlertBundle {
  alerts: WeatherAlert[];
  officialCount: number;
  derivedCount: number;
  fetchedAt: string;
  sources: string[];
}

export async function getAlerts(): Promise<AlertBundle> {
  return memoize('alert-bundle', 5 * 60 * 1000, async () => {
    const dataset = await getGlobalDataset();
    globalSnapshot = dataset;
    const official = await officialAlerts();
    const derived = derivedAlerts();
    return {
      alerts: [...official, ...derived].sort((a, b) => {
        const rank: Record<string, number> = { Extreme: 0, Severe: 1, Moderate: 2, Minor: 3, Unknown: 4 };
        return (rank[a.severity] ?? 4) - (rank[b.severity] ?? 4);
      }),
      officialCount: official.length,
      derivedCount: derived.length,
      fetchedAt: new Date().toISOString(),
      sources: ['NOAA / NWS', 'Open-Meteo'],
    };
  });
}
