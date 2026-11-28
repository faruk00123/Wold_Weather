// Shared domain types for Weatherverse. All external responses are validated at the boundary.

export type Locale = 'en' | 'bn' | 'ar' | 'hi' | 'ja' | 'fr' | 'de' | 'es' | 'pt' | 'zh';

export type Unit = 'celsius' | 'fahrenheit' | 'kelvin';

export type WindUnit = 'kmh' | 'mph' | 'ms';

export type ThemeMode = 'light' | 'dark';

/** RGB triplets used with `rgb(var(--token) / <alpha-value>)` in Tailwind. */
export interface ThemeTokens {
  accent: string;
  accent2: string;
  deep: string;
  glow: string;
  /** Explicit observatory variables. Optional for curated legacy country records. */
  primary?: string;
  secondary?: string;
  surface?: string;
  border?: string;
  chart?: string;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface CitySeed extends Coordinates {
  name: string;
  nativeName?: string;
  admin1?: string;
  population?: number;
}

export interface CountryConfig {
  slug: string;
  name: string;
  nativeName: string;
  iso2: string;
  locale: Locale;
  region: string;
  center: Coordinates;
  theme: ThemeTokens;
  cities: CitySeed[];
  summary?: string;
}

/** Lightweight country record used for globe dots and country-only search results. */
export interface CountryDot {
  slug: string;
  name: string;
  iso2: string;
  locale: Locale;
  latitude: number;
  longitude: number;
}

export interface Place {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  countryCode: string;
  countrySlug?: string;
  admin1?: string;
  population?: number;
  timezone?: string;
  featureCode?: string;
}

export interface NormalizedPlace {
  id: string;
  name: string;
  nativeName?: string;
  country: string;
  countrySlug: string;
  countryCode: string;
  region?: string;
  latitude: number;
  longitude: number;
  population?: number;
  timezone?: string;
  isCountry: boolean;
}

export interface CurrentConditions {
  time: string;
  temperature: number;
  apparentTemperature: number;
  relativeHumidity: number;
  dewPoint: number;
  precipitation: number;
  rain: number;
  snowfall: number;
  weatherCode: number;
  cloudCover: number;
  windSpeed: number;
  windDirection: number;
  windGusts: number;
  pressure: number;
  visibility: number | null;
  uvIndex: number | null;
  isDay: boolean;
}

export interface HourlyPoint {
  time: string;
  temperature: number;
  apparentTemperature: number | null;
  relativeHumidity: number | null;
  precipitationProbability: number | null;
  precipitation: number | null;
  weatherCode: number;
  windSpeed: number | null;
  windDirection: number | null;
  cloudCover: number | null;
  uvIndex: number | null;
  visibility: number | null;
  snowfall: number | null;
}

export interface DailyPoint {
  date: string;
  weatherCode: number;
  max: number;
  min: number;
  apparentMax: number | null;
  apparentMin: number | null;
  sunrise: string | null;
  sunset: string | null;
  precipitationSum: number | null;
  precipitationProbability: number | null;
  rainSum: number | null;
  snowfallSum: number | null;
  windSpeedMax: number | null;
  windGustsMax: number | null;
  uvIndexMax: number | null;
}

export interface HistoricalDay {
  date: string;
  max: number;
  min: number;
  precipitation: number;
}

export interface OutlookDay {
  date: string;
  max: number | null;
  min: number | null;
  spread: number | null;
}

export interface AirQuality {
  time: string;
  europeanAqi: number | null;
  usAqi: number | null;
  pm2_5: number | null;
  pm10: number | null;
  ozone: number | null;
  nitrogenDioxide: number | null;
}

export interface WeatherBundle {
  place: Place;
  current: CurrentConditions;
  hourly: HourlyPoint[];
  daily: DailyPoint[];
  /** Yesterday's observed daily range from the forecast API's past-days window. */
  yesterday: { date: string; max: number; min: number } | null;
  timezone: string;
  timezoneAbbreviation: string | null;
  fetchedAt: string;
  source: string;
  sourceUrl: string;
  units: {
    temperature: string;
    windSpeed: string;
    precipitation: string;
  };
}

/** One location in the global monitoring sample. */
export interface GlobalObservation {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  countrySlug: string;
  flag: string;
  latitude: number;
  longitude: number;
  timezone: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  dewPoint: number;
  windSpeed: number;
  windDirection: number;
  gusts: number;
  pressure: number;
  cloudCover: number;
  precipitation: number;
  weatherCode: number;
  isDay: boolean;
  max: number | null;
  min: number | null;
  uvMax: number | null;
  precipitationSum: number | null;
  snowfallSum: number | null;
  localTime: string;
  flagged: boolean;
}

export type RankingKey =
  | 'hottest'
  | 'coldest'
  | 'wettest'
  | 'windiest'
  | 'humid'
  | 'driest'
  | 'uv'
  | 'snowiest';

export interface RankingItem {
  rank: number;
  observation: GlobalObservation;
  value: number;
  unit: string;
}

export interface WeatherAlert {
  id: string;
  title: string;
  event: string;
  severity: 'Extreme' | 'Severe' | 'Moderate' | 'Minor' | 'Unknown';
  area: string;
  country: string;
  countryCode: string;
  countrySlug?: string;
  latitude: number | null;
  longitude: number | null;
  starts: string | null;
  ends: string | null;
  description: string;
  source: string;
  sourceUrl: string;
  official: boolean;
  kind: 'official' | 'derived';
}

export interface Earthquake {
  id: string;
  magnitude: number;
  place: string;
  time: string;
  updated: string;
  depth: number;
  latitude: number;
  longitude: number;
  url: string;
  felt: number | null;
  tsunami: boolean;
}

export type MapLayer = 'temperature' | 'precipitation' | 'wind' | 'cloud' | 'humidity' | 'pressure' | 'snow' | 'alerts';

export interface MapPoint {
  id: string;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  temperature: number;
  precipitation: number;
  windSpeed: number;
  humidity: number;
  cloudCover: number;
  pressure: number;
  snowfall: number;
  weatherCode: number;
}

export interface RadarFrame {
  time: string;
  url: string;
}

export interface RadarData {
  updatedAt: string;
  frames: RadarFrame[];
  source: string;
  sourceUrl: string;
}

export interface GlobalDataset {
  observations: GlobalObservation[];
  fetchedAt: string;
  source: string;
  sourceUrl: string;
  count: number;
  countryCount: number;
  stale: boolean;
  error?: string;
}
