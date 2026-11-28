import { z } from 'zod';
import { fetchJson } from '@/lib/http';
import type {
  AirQuality,
  CurrentConditions,
  DailyPoint,
  HistoricalDay,
  HourlyPoint,
  OutlookDay,
  Place,
  WeatherBundle,
} from '@/types';

const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const ARCHIVE_URL = 'https://archive-api.open-meteo.com/v1/archive';
const AIR_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const ENSEMBLE_URL = 'https://ensemble-api.open-meteo.com/v1/ensemble';

const nullableNumber = z.number().nullable();
const nullableString = z.string().nullable();

const currentSchema = z.object({
  time: z.string(),
  temperature_2m: z.number().optional(),
  apparent_temperature: z.number().optional(),
  relative_humidity_2m: z.number().optional(),
  precipitation: z.number().optional(),
  rain: z.number().optional(),
  snowfall: z.number().optional(),
  weather_code: z.number().optional(),
  cloud_cover: z.number().optional(),
  wind_speed_10m: z.number().optional(),
  wind_direction_10m: z.number().optional(),
  wind_gusts_10m: z.number().optional(),
  pressure_msl: z.number().optional(),
  surface_pressure: z.number().optional(),
  is_day: z.number().optional(),
});

const hourlySchema = z.object({
  time: z.array(z.string()).default([]),
  temperature_2m: z.array(nullableNumber).default([]),
  apparent_temperature: z.array(nullableNumber).optional(),
  relative_humidity_2m: z.array(nullableNumber).optional(),
  precipitation_probability: z.array(nullableNumber).optional(),
  precipitation: z.array(nullableNumber).optional(),
  weather_code: z.array(nullableNumber).optional(),
  wind_speed_10m: z.array(nullableNumber).optional(),
  wind_direction_10m: z.array(nullableNumber).optional(),
  cloud_cover: z.array(nullableNumber).optional(),
  uv_index: z.array(nullableNumber).optional(),
  visibility: z.array(nullableNumber).optional(),
  snowfall: z.array(nullableNumber).optional(),
});

const dailySchema = z.object({
  time: z.array(z.string()).default([]),
  weather_code: z.array(nullableNumber).optional(),
  temperature_2m_max: z.array(nullableNumber).optional(),
  temperature_2m_min: z.array(nullableNumber).optional(),
  apparent_temperature_max: z.array(nullableNumber).optional(),
  apparent_temperature_min: z.array(nullableNumber).optional(),
  sunrise: z.array(nullableString).optional(),
  sunset: z.array(nullableString).optional(),
  precipitation_sum: z.array(nullableNumber).optional(),
  precipitation_probability_max: z.array(nullableNumber).optional(),
  rain_sum: z.array(nullableNumber).optional(),
  snowfall_sum: z.array(nullableNumber).optional(),
  wind_speed_10m_max: z.array(nullableNumber).optional(),
  wind_gusts_10m_max: z.array(nullableNumber).optional(),
  uv_index_max: z.array(nullableNumber).optional(),
});

const forecastSchema = z.object({
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  timezone: z.string().optional(),
  timezone_abbreviation: z.string().optional(),
  current: currentSchema.optional(),
  hourly: hourlySchema.optional(),
  daily: dailySchema.optional(),
});

function valueAt<T>(array: T[] | undefined, index: number): T | undefined {
  return array?.[index];
}

function num(value: number | null | undefined, fallback = 0) {
  return value != null && Number.isFinite(value) ? value : fallback;
}

/** Magnus formula — dew point from temperature (°C) and relative humidity (%). */
export function dewPoint(temperature: number, humidity: number) {
  const a = 17.62;
  const b = 243.12;
  const clamped = Math.min(100, Math.max(1, humidity));
  const gamma = Math.log(clamped / 100) + (a * temperature) / (b + temperature);
  return (b * gamma) / (a - gamma);
}

function buildCoordinates(place: Place) {
  return `latitude=${place.latitude.toFixed(4)}&longitude=${place.longitude.toFixed(4)}`;
}

function buildForecastUrl(place: Place, forecastDays = 10) {
  const current = [
    'temperature_2m', 'relative_humidity_2m', 'apparent_temperature', 'is_day',
    'precipitation', 'rain', 'snowfall', 'weather_code', 'cloud_cover',
    'pressure_msl', 'surface_pressure', 'wind_speed_10m', 'wind_direction_10m', 'wind_gusts_10m',
  ].join(',');
  const hourly = [
    'temperature_2m', 'apparent_temperature', 'relative_humidity_2m',
    'precipitation_probability', 'precipitation', 'weather_code', 'wind_speed_10m',
    'wind_direction_10m', 'cloud_cover', 'uv_index', 'visibility', 'snowfall',
  ].join(',');
  const daily = [
    'weather_code', 'temperature_2m_max', 'temperature_2m_min',
    'apparent_temperature_max', 'apparent_temperature_min', 'sunrise', 'sunset',
    'precipitation_sum', 'precipitation_probability_max', 'rain_sum', 'snowfall_sum',
    'wind_speed_10m_max', 'wind_gusts_10m_max', 'uv_index_max',
  ].join(',');
  return `${FORECAST_URL}?${buildCoordinates(place)}&current=${current}&hourly=${hourly}&daily=${daily}&timezone=auto&past_days=1&forecast_days=${forecastDays}&temperature_unit=celsius&wind_speed_unit=kmh&precipitation_unit=mm`;
}

export async function getWeatherBundle(place: Place): Promise<WeatherBundle> {
  const raw = await fetchJson<unknown>(buildForecastUrl(place), { revalidate: 600, timeoutMs: 10000 });
  const parsed = forecastSchema.safeParse(raw);
  if (!parsed.success || !parsed.data.current) {
    throw new Error('Weather provider returned an incomplete response');
  }

  const data = parsed.data;
  const currentRaw = data.current;
  if (!currentRaw) throw new Error('Weather provider returned no current conditions');
  const temperature = num(currentRaw.temperature_2m);
  const humidity = num(currentRaw.relative_humidity_2m);
  const allHourly = data.hourly?.time.map((time, index): HourlyPoint => ({
    time,
    temperature: num(valueAt(data.hourly?.temperature_2m, index)),
    apparentTemperature: valueAt(data.hourly?.apparent_temperature, index) ?? null,
    relativeHumidity: valueAt(data.hourly?.relative_humidity_2m, index) ?? null,
    precipitationProbability: valueAt(data.hourly?.precipitation_probability, index) ?? null,
    precipitation: valueAt(data.hourly?.precipitation, index) ?? null,
    weatherCode: num(valueAt(data.hourly?.weather_code, index)),
    windSpeed: valueAt(data.hourly?.wind_speed_10m, index) ?? null,
    windDirection: valueAt(data.hourly?.wind_direction_10m, index) ?? null,
    cloudCover: valueAt(data.hourly?.cloud_cover, index) ?? null,
    uvIndex: valueAt(data.hourly?.uv_index, index) ?? null,
    visibility: valueAt(data.hourly?.visibility, index) ?? null,
    snowfall: valueAt(data.hourly?.snowfall, index) ?? null,
  })) ?? [];

  const firstFutureHour = allHourly.findIndex((point) => point.time >= currentRaw.time);
  const hourly = allHourly.slice(firstFutureHour >= 0 ? firstFutureHour : 0);
  const current: CurrentConditions = {
    time: currentRaw.time,
    temperature,
    apparentTemperature: num(currentRaw.apparent_temperature, temperature),
    relativeHumidity: humidity,
    dewPoint: dewPoint(temperature, humidity),
    precipitation: num(currentRaw.precipitation),
    rain: num(currentRaw.rain),
    snowfall: num(currentRaw.snowfall),
    weatherCode: num(currentRaw.weather_code),
    cloudCover: num(currentRaw.cloud_cover),
    windSpeed: num(currentRaw.wind_speed_10m),
    windDirection: num(currentRaw.wind_direction_10m),
    windGusts: num(currentRaw.wind_gusts_10m),
    pressure: num(currentRaw.pressure_msl, num(currentRaw.surface_pressure, 1013)),
    visibility: hourly[0]?.visibility ?? null,
    uvIndex: hourly[0]?.uvIndex ?? null,
    isDay: num(currentRaw.is_day, 1) === 1,
  };

  const allDaily = data.daily?.time.map((date, index): DailyPoint => ({
    date,
    weatherCode: num(valueAt(data.daily?.weather_code, index)),
    max: num(valueAt(data.daily?.temperature_2m_max, index)),
    min: num(valueAt(data.daily?.temperature_2m_min, index)),
    apparentMax: valueAt(data.daily?.apparent_temperature_max, index) ?? null,
    apparentMin: valueAt(data.daily?.apparent_temperature_min, index) ?? null,
    sunrise: valueAt(data.daily?.sunrise, index) ?? null,
    sunset: valueAt(data.daily?.sunset, index) ?? null,
    precipitationSum: valueAt(data.daily?.precipitation_sum, index) ?? null,
    precipitationProbability: valueAt(data.daily?.precipitation_probability_max, index) ?? null,
    rainSum: valueAt(data.daily?.rain_sum, index) ?? null,
    snowfallSum: valueAt(data.daily?.snowfall_sum, index) ?? null,
    windSpeedMax: valueAt(data.daily?.wind_speed_10m_max, index) ?? null,
    windGustsMax: valueAt(data.daily?.wind_gusts_10m_max, index) ?? null,
    uvIndexMax: valueAt(data.daily?.uv_index_max, index) ?? null,
  })) ?? [];

  const todayIndex = allDaily.findIndex((day) => day.date === currentRaw.time.slice(0, 10));
  const daily = allDaily.slice(Math.max(0, todayIndex));
  const previousDay = todayIndex > 0 ? allDaily[todayIndex - 1] : null;
  const yesterday = previousDay ? { date: previousDay.date, max: previousDay.max, min: previousDay.min } : null;

  return {
    place,
    current,
    hourly,
    daily,
    yesterday,
    timezone: data.timezone ?? 'UTC',
    timezoneAbbreviation: data.timezone_abbreviation ?? null,
    fetchedAt: new Date().toISOString(),
    source: 'Open-Meteo Forecast API',
    sourceUrl: FORECAST_URL,
    units: { temperature: '°C', windSpeed: 'km/h', precipitation: 'mm' },
  };
}

const archiveSchema = z.object({
  daily: z.object({
    time: z.array(z.string()).default([]),
    temperature_2m_max: z.array(nullableNumber).default([]),
    temperature_2m_min: z.array(nullableNumber).default([]),
    precipitation_sum: z.array(nullableNumber).default([]),
  }).optional(),
});

function isoDateDaysAgo(days: number) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString().slice(0, 10);
}

/** Archive observations: delayed by the provider, never synthesised. */
export async function getHistoricalComparison(place: Place): Promise<HistoricalDay[]> {
  const url = `${ARCHIVE_URL}?${buildCoordinates(place)}&start_date=${isoDateDaysAgo(7)}&end_date=${isoDateDaysAgo(2)}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`;
  const parsed = archiveSchema.safeParse(await fetchJson<unknown>(url, { revalidate: 21_600, timeoutMs: 10000 }));
  if (!parsed.success || !parsed.data.daily) return [];
  const daily = parsed.data.daily;
  return daily.time.map((date, index) => ({
    date,
    max: num(valueAt(daily.temperature_2m_max, index)),
    min: num(valueAt(daily.temperature_2m_min, index)),
    precipitation: num(valueAt(daily.precipitation_sum, index)),
  }));
}

const airSchema = z.object({
  current: z.object({
    time: z.string().optional(),
    us_aqi: nullableNumber.optional(),
    european_aqi: nullableNumber.optional(),
    pm2_5: nullableNumber.optional(),
    pm10: nullableNumber.optional(),
    ozone: nullableNumber.optional(),
    nitrogen_dioxide: nullableNumber.optional(),
  }).optional(),
});

export async function getAirQuality(place: Place): Promise<AirQuality | null> {
  const url = `${AIR_URL}?${buildCoordinates(place)}&current=us_aqi,european_aqi,pm2_5,pm10,ozone,nitrogen_dioxide&timezone=auto`;
  const parsed = airSchema.safeParse(await fetchJson<unknown>(url, { revalidate: 1800, timeoutMs: 9000 }));
  if (!parsed.success || !parsed.data.current) return null;
  const current = parsed.data.current;
  return {
    time: current.time ?? new Date().toISOString(),
    usAqi: current.us_aqi ?? null,
    europeanAqi: current.european_aqi ?? null,
    pm2_5: current.pm2_5 ?? null,
    pm10: current.pm10 ?? null,
    ozone: current.ozone ?? null,
    nitrogenDioxide: current.nitrogen_dioxide ?? null,
  };
}

const ensembleSchema = z.object({
  daily: z.record(z.string(), z.unknown()).optional(),
});

/** Averages the control series and every ensemble member for each day. */
function ensembleSeries(daily: Record<string, unknown>, prefix: string, days: number): Array<number | null> {
  const series = Object.entries(daily)
    .filter(([key, value]) =>
      Array.isArray(value) && (key === prefix || key.startsWith(`${prefix}_member`)))
    .map(([, value]) => value as unknown[]);

  return Array.from({ length: days }, (_, index) => {
    const values = series
      .map((member) => member[index])
      .filter((value): value is number => typeof value === 'number' && Number.isFinite(value));
    return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
  });
}

/** 30-day ensemble estimate. Returns null on provider gaps — never invented values. */
export async function getLongRangeOutlook(place: Place): Promise<OutlookDay[] | null> {
  // `best_match` is not supported by the Ensemble API; GFS seamless covers the full 30-day window.
  const url = `${ENSEMBLE_URL}?${buildCoordinates(place)}&daily=temperature_2m_max,temperature_2m_min&forecast_days=30&timezone=auto&models=gfs_seamless`;
  const parsed = ensembleSchema.safeParse(await fetchJson<unknown>(url, { revalidate: 21_600, timeoutMs: 10000, retries: 1 }));
  if (!parsed.success || !parsed.data.daily) return null;
  const daily = parsed.data.daily;
  const time = Array.isArray(daily.time) ? (daily.time as string[]).slice(0, 30) : [];
  if (!time.length) return null;

  const maxValues = ensembleSeries(daily, 'temperature_2m_max', time.length);
  const minValues = ensembleSeries(daily, 'temperature_2m_min', time.length);
  if (!maxValues.some((value) => value != null) && !minValues.some((value) => value != null)) return null;

  return time.map((date, index) => {
    const max = maxValues[index] ?? null;
    const min = minValues[index] ?? null;
    return {
      date,
      max,
      min,
      spread: max != null && min != null ? max - min : null,
    };
  });
}
