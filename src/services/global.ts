import { z } from 'zod';
import { COUNTRIES } from '@/data/countries';
import { fetchJson, memoize } from '@/lib/http';
import { dewPoint } from '@/services/weather';
import { slugifyCountry } from '@/data/countries';
import { flagEmoji } from '@/lib/utils';
import type { GlobalDataset, GlobalObservation, MapPoint, RankingItem, RankingKey } from '@/types';

const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

/** One representative city per country plus a few extra global cities makes a broad, balanced sample. */
export const GLOBAL_SEEDS = COUNTRIES.flatMap((country) =>
  country.cities.slice(0, country.cities.length > 4 ? 2 : 1).map((city) => ({
    ...city,
    country: country.name,
    countryCode: country.iso2,
    countrySlug: country.slug,
    flag: flagEmoji(country.iso2),
  })),
);

const nullableNumber = z.number().nullable();

const locationSchema = z.object({
  current: z.object({
    time: z.string().optional(),
    temperature_2m: z.number().optional(),
    apparent_temperature: z.number().optional(),
    relative_humidity_2m: z.number().optional(),
    precipitation: z.number().optional(),
    weather_code: z.number().optional(),
    cloud_cover: z.number().optional(),
    wind_speed_10m: z.number().optional(),
    wind_direction_10m: z.number().optional(),
    wind_gusts_10m: z.number().optional(),
    pressure_msl: z.number().optional(),
    surface_pressure: z.number().optional(),
    is_day: z.number().optional(),
  }).optional(),
  daily: z.object({
    temperature_2m_max: z.array(nullableNumber).optional(),
    temperature_2m_min: z.array(nullableNumber).optional(),
    uv_index_max: z.array(nullableNumber).optional(),
    precipitation_sum: z.array(nullableNumber).optional(),
    snowfall_sum: z.array(nullableNumber).optional(),
  }).optional(),
  timezone: z.string().optional(),
}).passthrough();

const responseSchema = z.union([z.array(locationSchema), locationSchema]);

function n(value: unknown, fallback = 0) {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function buildUrl() {
  const latitudes = GLOBAL_SEEDS.map((seed) => seed.latitude.toFixed(3)).join(',');
  const longitudes = GLOBAL_SEEDS.map((seed) => seed.longitude.toFixed(3)).join(',');
  const current = [
    'temperature_2m', 'apparent_temperature', 'relative_humidity_2m', 'precipitation',
    'weather_code', 'cloud_cover', 'wind_speed_10m', 'wind_direction_10m',
    'wind_gusts_10m', 'pressure_msl', 'surface_pressure', 'is_day',
  ].join(',');
  const daily = [
    'temperature_2m_max', 'temperature_2m_min', 'uv_index_max', 'precipitation_sum', 'snowfall_sum',
  ].join(',');
  return `${FORECAST_URL}?latitude=${latitudes}&longitude=${longitudes}&current=${current}&daily=${daily}&timezone=auto&forecast_days=1&temperature_unit=celsius&wind_speed_unit=kmh&precipitation_unit=mm`;
}

async function loadDataset(): Promise<GlobalDataset> {
  const fetchedAt = new Date().toISOString();
  try {
    const parsed = responseSchema.safeParse(await fetchJson<unknown>(buildUrl(), {
      revalidate: 600,
      timeoutMs: 15_000,
      retries: 2,
    }));
    if (!parsed.success) throw new Error('Unexpected shape from the global weather provider');

    const locations = Array.isArray(parsed.data) ? parsed.data : [parsed.data];
    const observations: GlobalObservation[] = GLOBAL_SEEDS.flatMap((seed, index) => {
      const location = locations[index];
      if (!location?.current) return [];
      const current = location.current;
      const temperature = n(current.temperature_2m);
      const humidity = n(current.relative_humidity_2m);
      const daily = location.daily;
      const slug = seed.countrySlug ?? slugifyCountry(seed.country);
      return [{
        id: `${slug}-${slugifyCountry(seed.name)}`,
        name: seed.name,
        country: seed.country,
        countryCode: seed.countryCode ?? '',
        countrySlug: slug,
        flag: seed.flag,
        latitude: seed.latitude,
        longitude: seed.longitude,
        timezone: location.timezone ?? 'UTC',
        temperature,
        feelsLike: n(current.apparent_temperature, temperature),
        humidity,
        dewPoint: dewPoint(temperature, humidity),
        windSpeed: n(current.wind_speed_10m),
        windDirection: n(current.wind_direction_10m),
        gusts: n(current.wind_gusts_10m),
        pressure: n(current.pressure_msl, n(current.surface_pressure, 1013)),
        cloudCover: n(current.cloud_cover),
        precipitation: n(current.precipitation),
        weatherCode: n(current.weather_code),
        isDay: n(current.is_day, 1) === 1,
        max: daily?.temperature_2m_max?.[0] ?? null,
        min: daily?.temperature_2m_min?.[0] ?? null,
        uvMax: daily?.uv_index_max?.[0] ?? null,
        precipitationSum: daily?.precipitation_sum?.[0] ?? null,
        snowfallSum: daily?.snowfall_sum?.[0] ?? null,
        localTime: current.time ?? '',
        flagged: false,
      } satisfies GlobalObservation];
    });

    return {
      observations,
      fetchedAt,
      source: 'Open-Meteo Forecast API',
      sourceUrl: FORECAST_URL,
      count: observations.length,
      countryCount: new Set(observations.map((item) => item.countryCode)).size,
      stale: observations.length === 0,
      ...(observations.length === 0 ? { error: 'Provider returned no usable locations' } : {}),
    };
  } catch (error) {
    return {
      observations: [],
      fetchedAt,
      source: 'Open-Meteo Forecast API',
      sourceUrl: FORECAST_URL,
      count: 0,
      countryCount: 0,
      stale: true,
      error: error instanceof Error ? error.message : 'Unknown upstream error',
    };
  }
}

export function getGlobalDataset() {
  return memoize('global-dataset', 5 * 60 * 1000, loadDataset);
}

const RANKING_FIELDS: Record<RankingKey, { unit: string; get: (o: GlobalObservation) => number | null; direction: 'desc' | 'asc' }> = {
  hottest: { unit: '°C', get: (o) => o.temperature, direction: 'desc' },
  coldest: { unit: '°C', get: (o) => o.temperature, direction: 'asc' },
  wettest: { unit: 'mm', get: (o) => Math.max(o.precipitation, o.precipitationSum ?? 0), direction: 'desc' },
  windiest: { unit: 'km/h', get: (o) => o.windSpeed, direction: 'desc' },
  humid: { unit: '%', get: (o) => o.humidity, direction: 'desc' },
  driest: { unit: '%', get: (o) => o.humidity, direction: 'asc' },
  uv: { unit: 'UVI', get: (o) => o.uvMax, direction: 'desc' },
  snowiest: { unit: 'cm', get: (o) => Math.max(o.snowfallSum ?? 0, o.precipitation > 0 && o.temperature < 1 ? o.precipitation : 0), direction: 'desc' },
};

export function getRanking(dataset: GlobalDataset, key: RankingKey, limit = 10): RankingItem[] {
  const field = RANKING_FIELDS[key];
  if (!field) return [];
  return dataset.observations
    .map((observation) => ({ observation, value: field.get(observation) }))
    .filter((item): item is { observation: GlobalObservation; value: number } =>
      item.value != null && Number.isFinite(item.value))
    .sort((a, b) => field.direction === 'desc' ? b.value - a.value : a.value - b.value)
    .slice(0, limit)
    .map((item, index) => ({ rank: index + 1, ...item, unit: field.unit }));
}

export function toMapPoints(dataset: GlobalDataset): MapPoint[] {
  return dataset.observations.map((observation) => ({
    id: observation.id,
    name: observation.name,
    country: observation.country,
    latitude: observation.latitude,
    longitude: observation.longitude,
    temperature: observation.temperature,
    precipitation: observation.precipitation,
    windSpeed: observation.windSpeed,
    humidity: observation.humidity,
    cloudCover: observation.cloudCover,
    pressure: observation.pressure,
    snowfall: observation.snowfallSum ?? 0,
    weatherCode: observation.weatherCode,
  }));
}
