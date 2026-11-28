import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { WeatherDashboard } from '@/components/home/weather-dashboard';
import { observationToPlace } from '@/lib/place';
import { getGlobalDataset } from '@/services/global';
import { getAlerts } from '@/services/alerts';
import { getEarthquakes } from '@/services/earthquakes';
import { getRadar } from '@/services/radar';
import {
  getAirQuality, getHistoricalComparison, getLongRangeOutlook, getWeatherBundle,
} from '@/services/weather';
import type { GlobalObservation, WeatherBundle } from '@/types';

export const revalidate = 600;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('home');
  return {
    title: 'Global Weather Intelligence',
    description: t('overviewDesc'),
    alternates: { canonical: '/' },
    openGraph: { title: 'Weatherverse — Global Weather Intelligence', description: t('overviewDesc'), url: '/' },
  };
}

/** Build a bundle from the already-fetched global network if the detail API is unavailable. */
function fallbackBundle(observation: GlobalObservation): WeatherBundle {
  const place = observationToPlace(observation);
  return {
    place,
    current: {
      time: observation.localTime || new Date().toISOString(),
      temperature: observation.temperature,
      apparentTemperature: observation.feelsLike,
      relativeHumidity: observation.humidity,
      dewPoint: observation.dewPoint,
      precipitation: observation.precipitation,
      rain: 0,
      snowfall: observation.snowfallSum ?? 0,
      weatherCode: observation.weatherCode,
      cloudCover: observation.cloudCover,
      windSpeed: observation.windSpeed,
      windDirection: observation.windDirection,
      windGusts: observation.gusts,
      pressure: observation.pressure,
      visibility: null,
      uvIndex: observation.uvMax,
      isDay: observation.isDay,
    },
    hourly: [],
    daily: observation.max != null && observation.min != null
      ? [{
        date: observation.localTime.slice(0, 10),
        weatherCode: observation.weatherCode,
        max: observation.max,
        min: observation.min,
        apparentMax: null,
        apparentMin: null,
        sunrise: null,
        sunset: null,
        precipitationSum: observation.precipitationSum,
        precipitationProbability: null,
        rainSum: null,
        snowfallSum: observation.snowfallSum,
        windSpeedMax: null,
        windGustsMax: null,
        uvIndexMax: observation.uvMax,
      }]
      : [],
    yesterday: null,
    timezone: observation.timezone,
    timezoneAbbreviation: null,
    fetchedAt: new Date().toISOString(),
    source: 'Open-Meteo global network',
    sourceUrl: 'https://open-meteo.com/',
    units: { temperature: '°C', windSpeed: 'km/h', precipitation: 'mm' },
  };
}

export default async function HomePage() {
  const t = await getTranslations('footer');
  const [dataset, alertBundle, quakeFeed, radar] = await Promise.all([
    getGlobalDataset(),
    getAlerts(),
    getEarthquakes(),
    getRadar(),
  ]);

  const defaultObservation = dataset.observations.find((item) => item.name.toLowerCase() === 'dhaka')
    ?? dataset.observations[0];
  const defaultPlace = defaultObservation ? observationToPlace(defaultObservation) : null;

  const [weatherResult, airResult, historyResult, outlookResult] = await Promise.allSettled([
    defaultPlace ? getWeatherBundle(defaultPlace) : Promise.reject(new Error('No locations available')),
    defaultPlace ? getAirQuality(defaultPlace) : Promise.resolve(null),
    defaultPlace ? getHistoricalComparison(defaultPlace) : Promise.resolve([]),
    defaultPlace ? getLongRangeOutlook(defaultPlace) : Promise.resolve(null),
  ]);

  const initialWeather = weatherResult.status === 'fulfilled'
    ? weatherResult.value
    : fallbackBundle(
      defaultObservation ?? {
        id: 'fallback', name: 'Dhaka', country: 'Bangladesh', countryCode: 'BD', countrySlug: 'bangladesh',
        flag: '🇧🇩', latitude: 23.8103, longitude: 90.4125, timezone: 'Asia/Dhaka', temperature: 0,
        feelsLike: 0, humidity: 0, dewPoint: 0, windSpeed: 0, windDirection: 0, gusts: 0, pressure: 0,
        cloudCover: 0, precipitation: 0, weatherCode: 0, isDay: true, max: null, min: null, uvMax: null,
        precipitationSum: null, snowfallSum: null, localTime: '', flagged: false,
      },
    );
  const initialAir = airResult.status === 'fulfilled' ? airResult.value : null;
  const initialHistory = historyResult.status === 'fulfilled' ? historyResult.value : [];
  const initialOutlook = outlookResult.status === 'fulfilled' ? outlookResult.value : null;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Weatherverse — Global Weather Intelligence',
    url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://weatherverse.vercel.app',
    description: t('description'),
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${process.env.NEXT_PUBLIC_SITE_URL ?? 'https://weatherverse.vercel.app'}/weather?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <WeatherDashboard
        dataset={dataset}
        alerts={alertBundle.alerts}
        earthquakes={quakeFeed.earthquakes}
        radar={radar}
        initialWeather={initialWeather}
        initialAir={initialAir}
        initialHistory={initialHistory}
        initialOutlook={initialOutlook}
      />
    </>
  );
}
