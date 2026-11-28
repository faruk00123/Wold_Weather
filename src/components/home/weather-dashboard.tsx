'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import {
  Activity, Globe2, Loader2, MapPinned, RadioTower, ShieldAlert, Waves,
} from 'lucide-react';
import { SectionHeading } from '@/components/layout/section-heading';
import { HeroSection } from '@/components/home/hero-section';
import { LocationTelemetry } from '@/components/weather/location-telemetry';
import { ForecastPanel } from '@/components/weather/forecast-panel';
import { SmartInsights } from '@/components/weather/smart-insights';
import { WeatherMapLazy } from '@/components/map/weather-map-lazy';
import { AlertsList } from '@/components/weather/alerts-list';
import { EarthquakeList } from '@/components/weather/earthquake-list';
import { RankingBoard } from '@/components/weather/ranking-board';
import { CountryGrid } from '@/components/weather/country-grid';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/components/providers/app-provider';
import { observationToPlace } from '@/lib/place';
import type {
  AirQuality, Earthquake, GlobalDataset, HistoricalDay, OutlookDay, Place, RadarData,
  WeatherAlert, WeatherBundle,
} from '@/types';

function coords(place: Place) {
  return new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    name: place.name,
    country: place.country,
    countryCode: place.countryCode,
    countrySlug: place.countrySlug ?? '',
  });
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Request failed');
  return response.json() as Promise<T>;
}

function fetchWeather(place: Place) {
  return fetchJson<WeatherBundle>(`/api/weather?${coords(place)}`);
}

function fetchAir(place: Place) {
  return fetchJson<{ air: AirQuality | null }>(`/api/air-quality?${coords(place)}`)
    .then((payload) => payload.air);
}

function fetchHistory(place: Place) {
  return fetchJson<{ days: HistoricalDay[] }>(`/api/history?${coords(place)}`)
    .then((payload) => payload.days ?? []);
}

function fetchOutlook(place: Place) {
  return fetchJson<{ days: OutlookDay[] | null }>(`/api/outlook?${coords(place)}`)
    .then((payload) => payload.days ?? null);
}

function samePlace(a: Place, b: Place) {
  return Math.abs(a.latitude - b.latitude) < 0.001 && Math.abs(a.longitude - b.longitude) < 0.001;
}

export function WeatherDashboard({
  dataset,
  alerts,
  earthquakes,
  radar,
  initialWeather,
  initialAir,
  initialHistory,
  initialOutlook,
}: {
  dataset: GlobalDataset;
  alerts: WeatherAlert[];
  earthquakes: Earthquake[];
  radar: RadarData | null;
  initialWeather: WeatherBundle;
  initialAir: AirQuality | null;
  initialHistory: HistoricalDay[];
  initialOutlook: OutlookDay[] | null;
}) {
  const t = useTranslations();
  const { activePlace, isFavorite, toggleFavorite } = useApp();
  const defaultPlace = useMemo<Place>(
    () => observationToPlace(dataset.observations.find((item) => item.name.toLowerCase() === 'dhaka') ?? dataset.observations[0] ?? {
      id: 'fallback', name: 'Dhaka', country: 'Bangladesh', countryCode: 'BD', countrySlug: 'bangladesh',
      flag: '🇧🇩', latitude: 23.8103, longitude: 90.4125, timezone: 'Asia/Dhaka',
      feelsLike: 0, humidity: 0, dewPoint: 0, windSpeed: 0, windDirection: 0, gusts: 0,
      pressure: 0, cloudCover: 0, precipitation: 0, weatherCode: 0, isDay: true,
      max: null, min: null, uvMax: null, precipitationSum: null, snowfallSum: null,
      localTime: '', flagged: false, temperature: 0,
    }),
    [dataset.observations],
  );
  const place = activePlace ?? defaultPlace;
  const isDefault = samePlace(place, defaultPlace);

  const weatherQuery = useQuery({
    queryKey: ['dashboard-weather', place.latitude, place.longitude],
    queryFn: () => fetchWeather(place),
    initialData: isDefault ? initialWeather : undefined,
    staleTime: 5 * 60 * 1000,
  });
  const airQuery = useQuery({
    queryKey: ['dashboard-air', place.latitude, place.longitude],
    queryFn: () => fetchAir(place),
    initialData: isDefault ? initialAir : undefined,
    staleTime: 10 * 60 * 1000,
  });
  const historyQuery = useQuery({
    queryKey: ['dashboard-history', place.latitude, place.longitude],
    queryFn: () => fetchHistory(place),
    initialData: isDefault ? initialHistory : undefined,
    staleTime: 6 * 60 * 60 * 1000,
  });
  const outlookQuery = useQuery({
    queryKey: ['dashboard-outlook', place.latitude, place.longitude],
    queryFn: () => fetchOutlook(place),
    initialData: isDefault ? initialOutlook : undefined,
    staleTime: 6 * 60 * 60 * 1000,
  });

  const weather = weatherQuery.data ?? initialWeather;
  const air = airQuery.data ?? null;
  const history = historyQuery.data ?? [];
  const outlook = outlookQuery.data ?? null;
  const activeObservation = dataset.observations.find((item) => samePlace(observationToPlace(item), place)) ?? null;
  const loading = weatherQuery.isFetching || airQuery.isFetching || historyQuery.isFetching || outlookQuery.isFetching;

  return (
    <>
      <HeroSection
        observations={dataset.observations}
        place={place}
        weather={weather}
        air={air}
        isFavorite={isFavorite(place)}
        onToggleFavorite={() => toggleFavorite(place)}
      />

      <section id="telemetry" className="mx-auto max-w-[1680px] scroll-mt-24 px-4 py-8 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="01 · Telemetry"
          title={t('dashboard.telemetryTitle')}
          description={t('dashboard.telemetryDescription')}
        />
        <div className="mb-4 flex flex-wrap items-center gap-2 text-[10px] text-muted">
          <Badge tone="accent"><RadioTower className="h-3 w-3" />{weather.source}</Badge>
          <Badge tone="neutral">{t('common.updated')} {new Date(weather.fetchedAt).toLocaleTimeString()}</Badge>
          {loading && <span className="inline-flex items-center gap-1 text-accent"><Loader2 className="h-3 w-3 animate-spin" />{t('common.loading')}</span>}
        </div>
        <LocationTelemetry weather={weather} air={air} history={history} />
      </section>

      <section id="forecasts" className="mx-auto max-w-[1680px] scroll-mt-24 px-4 py-8 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="02 · Forecasts"
          title={t('dashboard.forecastTitle')}
          description={t('dashboard.forecastDescription')}
        />
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <ForecastPanel weather={weather} outlook={outlook} history={history} />
          </div>
          <div className="min-w-0 lg:col-span-5">
            <SmartInsights weather={weather} air={air} dataset={dataset} activeObservation={activeObservation} />
          </div>
        </div>
      </section>

      <section id="map-alerts" className="mx-auto max-w-[1680px] scroll-mt-24 px-4 py-8 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="03 · Cartography & signals"
          title={t('dashboard.mapTitle')}
          description={t('dashboard.mapDescription')}
          href="/map"
          linkLabel={t('common.viewAll')}
        />
        <div className="grid items-start gap-6 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <WeatherMapLazy observations={dataset.observations} alerts={alerts} radar={radar} />
          </div>
          <div className="min-w-0 space-y-6 lg:col-span-5">
            <div className="glass rounded-2xl p-4 sm:p-5">
              <div className="mb-3 flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-amber-300" />
                <h3 className="text-sm font-bold text-ink">{t('home.alerts')}</h3>
              </div>
              <AlertsList alerts={alerts} limit={4} />
              <p className="mt-3 text-[10px] leading-relaxed text-muted/80">{t('alerts.noOfficial')}</p>
            </div>
            <div className="glass rounded-2xl p-4 sm:p-5">
              <div className="mb-3 flex items-center gap-2">
                <Waves className="h-4 w-4 text-accent2" />
                <h3 className="text-sm font-bold text-ink">{t('home.quakes')}</h3>
              </div>
              <EarthquakeList earthquakes={earthquakes} limit={4} />
              <p className="mt-3 text-[10px] leading-relaxed text-muted/80">{t('quakes.disclaimer')}</p>
            </div>
          </div>
        </div>
      </section>

      <section id="rankings-directory" className="mx-auto max-w-[1680px] scroll-mt-24 px-4 py-8 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="04 · Directory"
          title={t('dashboard.rankingsTitle')}
          description={t('dashboard.rankingsDescription')}
          href="/rankings"
          linkLabel={t('common.viewAll')}
        />
        <div className="grid items-start gap-6 xl:grid-cols-12">
          <div className="min-w-0 xl:col-span-7">
            <RankingBoard dataset={dataset} limit={10} />
          </div>
          <div className="min-w-0 xl:col-span-5">
            <div className="glass rounded-2xl p-4 sm:p-5">
              <div className="mb-4 flex items-center gap-2">
                <Globe2 className="h-4 w-4 text-accent" />
                <h3 className="text-sm font-bold text-ink">{t('home.countries')}</h3>
              </div>
              <CountryGrid observations={dataset.observations} limit={8} />
              <p className="mt-4 flex items-start gap-2 border-t border-line/10 pt-3 text-[10px] leading-relaxed text-muted/80">
                <MapPinned className="mt-0.5 h-3 w-3 shrink-0 text-accent2" />
                {t('home.coverageNote')}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1680px] px-4 pb-4 pt-8 sm:px-6 lg:px-8">
        <div className="glass flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5 sm:p-7">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent/10 text-accent">
              <Activity className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-ink">{t('dashboard.statusTitle')}</p>
              <p className="text-[11px] text-muted">{t('dashboard.statusDescription')}</p>
            </div>
          </div>
          <Badge tone="accent">{dataset.count} {t('dashboard.liveStations')}</Badge>
        </div>
      </section>
    </>
  );
}
