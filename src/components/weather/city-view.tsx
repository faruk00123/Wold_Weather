'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import {
  ChevronRight, Cloud, Compass, Droplets, Eye, Gauge, Loader2, MapPin, RefreshCw,
  Snowflake, Sun, SunMedium, Sunrise, Sunset, Thermometer, Wind,
} from 'lucide-react';
import { SectionHeading } from '@/components/layout/section-heading';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { WeatherStat } from '@/components/weather/weather-stat';
import { ScenicCountryPanel } from '@/components/weather/scenic-country-panel';
import { WeatherIcon } from '@/components/weather/weather-icon';
import { AlertsList } from '@/components/weather/alerts-list';
import { WeatherMapLazy } from '@/components/map/weather-map-lazy';
import { DailyChart, HistoryChart, HourlyChart, OutlookChart } from '@/components/charts/forecast-charts';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/components/providers/app-provider';
import {
  compassDirection, flagEmoji, formatLocalDate, formatLocalTime, formatTemp, round, slugify,
} from '@/lib/utils';
import { weatherLabel } from '@/lib/weather-codes';
import type {
  AirQuality, CitySeed, CountryConfig, GlobalObservation, HistoricalDay, OutlookDay, Place, WeatherAlert, WeatherBundle,
} from '@/types';

async function refreshWeather(place: Place): Promise<WeatherBundle> {
  const params = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    name: place.name,
    country: place.country,
    countryCode: place.countryCode,
    countrySlug: place.countrySlug ?? '',
  });
  const response = await fetch(`/api/weather?${params}`);
  if (!response.ok) throw new Error('Refresh failed');
  return response.json();
}

export function CityView({
  place,
  country,
  initialWeather,
  history,
  outlook,
  air,
  nearby,
  countryObservations,
  alerts,
}: {
  place: Place;
  country: CountryConfig;
  initialWeather: WeatherBundle;
  history: HistoricalDay[];
  outlook: OutlookDay[] | null;
  air: AirQuality | null;
  nearby: CitySeed[];
  countryObservations: GlobalObservation[];
  alerts: WeatherAlert[];
}) {
  const t = useTranslations();
  const tc = useTranslations('conditions');
  const { unit, locale } = useApp();
  const { data: bundle, isFetching, refetch } = useQuery({
    queryKey: ['weather', place.latitude, place.longitude],
    queryFn: () => refreshWeather(place),
    initialData: initialWeather,
    staleTime: 5 * 60 * 1000,
  });
  const weather = bundle ?? initialWeather;
  const current = weather.current;
  const condition = tc(String(current.weatherCode), { fallback: weatherLabel(current.weatherCode) });

  return (
    <div className="mx-auto max-w-[1500px] px-4 py-8 sm:px-6 lg:px-9">
      <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-[11px] text-muted" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-accent">{t('nav.home')}</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href={`/weather/${country.slug}`} className="hover:text-accent">{country.name}</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-ink">{place.name}</span>
      </nav>

      <section className="glass noise relative overflow-hidden rounded-3xl p-6 sm:p-9">
        <div className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-accent/15 blur-[110px]" />
        <div className="relative flex flex-wrap items-start justify-between gap-8">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-3xl" aria-hidden="true">{flagEmoji(place.countryCode || country.iso2)}</span>
              <div>
                <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-ink sm:text-5xl">{place.name}</h1>
                <p className="mt-1 text-sm text-muted">{place.admin1 ? `${place.admin1}, ` : ''}{place.country || country.name}</p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <WeatherIcon code={current.weatherCode} isDay={current.isDay} size={48} />
              <div>
                <p className="font-[family-name:var(--font-display)] text-6xl font-bold tracking-tight text-gradient sm:text-7xl">
                  {formatTemp(current.temperature, unit)}
                </p>
                <p className="mt-1 text-sm text-muted">{condition} · {t('weather.feelsLike')} {formatTemp(current.apparentTemperature, unit)}</p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <Badge tone="accent">{t('weather.localTime')} {formatLocalTime(current.time, weather.timezone, locale)}</Badge>
              <Badge tone="neutral">{formatLocalDate(current.time, weather.timezone, locale)}</Badge>
              <Badge tone="neutral"><Compass className="h-3 w-3" />{Math.abs(place.latitude).toFixed(2)}°{place.latitude >= 0 ? 'N' : 'S'}, {Math.abs(place.longitude).toFixed(2)}°{place.longitude >= 0 ? 'E' : 'W'}</Badge>
            </div>
          </div>
          <div className="flex flex-col items-end gap-3">
            <button
              onClick={() => void refetch()}
              className="inline-flex items-center gap-2 rounded-xl border border-line/15 bg-panel/40 px-3 py-2 text-[11px] font-semibold text-muted transition-colors hover:border-accent/40 hover:text-ink"
              aria-label="Refresh weather data"
            >
              {isFetching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
              {t('common.updated')} {formatLocalTime(weather.fetchedAt, weather.timezone, locale)}
            </button>
            <div className="rounded-2xl border border-line/12 bg-panel/30 px-4 py-3 text-end text-[10px] text-muted">
              <p className="font-bold uppercase tracking-widest text-accent">{weather.source}</p>
              <p className="mt-1">{t('common.observed')} · {t('weather.updated')}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-6">
        <ScenicCountryPanel key={country.slug} slug={country.slug} compact />
      </section>

      <section className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        <WeatherStat icon={Thermometer} label={t('weather.high')} value={formatTemp(weather.daily[0]?.max, unit)} detail={t('weather.today')} />
        <WeatherStat icon={Thermometer} label={t('weather.low')} value={formatTemp(weather.daily[0]?.min, unit)} detail={t('weather.today')} />
        <WeatherStat icon={Droplets} label={t('weather.humidity')} value={`${Math.round(current.relativeHumidity)}%`} detail={`${t('weather.dewPoint')} ${formatTemp(current.dewPoint, unit)}`} />
        <WeatherStat icon={Wind} label={t('weather.wind')} value={`${Math.round(current.windSpeed)} km/h`} detail={`${compassDirection(current.windDirection)} · ${t('weather.gusts')} ${Math.round(current.windGusts)}`} />
        <WeatherStat icon={Gauge} label={t('weather.pressure')} value={`${Math.round(current.pressure)} ${t('common.hPa')}`} detail={t('weather.pressure')} />
        <WeatherStat icon={Cloud} label={t('weather.cloudCover')} value={`${Math.round(current.cloudCover)}%`} detail={condition} />
        <WeatherStat icon={Eye} label={t('weather.visibility')} value={current.visibility != null ? `${round(current.visibility / 1000, 1)} ${t('common.km')}` : '—'} detail={t('weather.visibility')} />
        <WeatherStat icon={SunMedium} label={t('weather.uvIndex')} value={current.uvIndex != null ? current.uvIndex.toFixed(1) : '—'} detail={t('weather.uvIndex')} />
        <WeatherStat icon={Sunrise} label={t('weather.sunrise')} value={formatLocalTime(weather.daily[0]?.sunrise ?? undefined, weather.timezone, locale)} detail={t('weather.today')} />
        <WeatherStat icon={Sunset} label={t('weather.sunset')} value={formatLocalTime(weather.daily[0]?.sunset ?? undefined, weather.timezone, locale)} detail={t('weather.today')} />
        <WeatherStat icon={Snowflake} label={t('weather.snowfall')} value={`${round(current.snowfall, 1)} cm`} detail={t('weather.precipitation')} />
        <WeatherStat icon={Sun} label={t('weather.rainProbability')} value={`${weather.hourly[0]?.precipitationProbability ?? 0}%`} detail={`${round(current.precipitation, 1)} mm`} />
      </section>

      <section className="mt-10">
        <Tabs defaultValue="hourly">
          <TabsList>
            <TabsTrigger value="hourly">{t('weather.hourly')}</TabsTrigger>
            <TabsTrigger value="daily">{t('weather.daily')}</TabsTrigger>
            <TabsTrigger value="outlook">{t('weather.outlook')}</TabsTrigger>
            <TabsTrigger value="history">{t('weather.history')}</TabsTrigger>
            <TabsTrigger value="air">{t('weather.air')}</TabsTrigger>
            <TabsTrigger value="alerts">{t('nav.alerts')}</TabsTrigger>
          </TabsList>

          <TabsContent value="hourly"><HourlyChart hours={weather.hourly} timezone={weather.timezone} /></TabsContent>
          <TabsContent value="daily"><DailyChart days={weather.daily} timezone={weather.timezone} /></TabsContent>
          <TabsContent value="outlook">
            {outlook && outlook.length > 0 ? <OutlookChart days={outlook} timezone={weather.timezone} /> : (
              <div className="rounded-2xl border border-line/12 bg-panel/30 p-8 text-center text-sm text-muted">{t('weather.noData')}</div>
            )}
          </TabsContent>
          <TabsContent value="history">
            {history.length > 0 ? <HistoryChart days={history} /> : (
              <div className="rounded-2xl border border-line/12 bg-panel/30 p-8 text-center text-sm text-muted">{t('weather.noHistory')}</div>
            )}
          </TabsContent>
          <TabsContent value="air">
            <div className="glass rounded-2xl p-5">
              <p className="text-sm font-bold text-ink">{t('weather.airTitle')}</p>
              {air ? (
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <WeatherStat icon={Wind} label="US AQI" value={air.usAqi != null ? String(Math.round(air.usAqi)) : '—'} />
                  <WeatherStat icon={Wind} label="European AQI" value={air.europeanAqi != null ? String(Math.round(air.europeanAqi)) : '—'} />
                  <WeatherStat icon={Droplets} label="PM2.5" value={air.pm2_5 != null ? `${round(air.pm2_5, 1)} µg/m³` : '—'} />
                  <WeatherStat icon={Cloud} label="PM10" value={air.pm10 != null ? `${round(air.pm10, 1)} µg/m³` : '—'} />
                </div>
              ) : <p className="mt-3 text-sm text-muted">{t('weather.noData')}</p>}
              <p className="mt-4 text-[10px] text-muted">{t('weather.airNote')}</p>
            </div>
          </TabsContent>
          <TabsContent value="alerts"><AlertsList alerts={alerts.filter((item) => item.countryCode === (place.countryCode || country.iso2))} limit={8} /></TabsContent>
        </Tabs>
      </section>

      <section className="mt-10">
        <SectionHeading title={t('nav.map')} description={t('map.subtitle')} href="/map" linkLabel={t('common.viewAll')} />
        <WeatherMapLazy observations={countryObservations.length ? countryObservations : [{
          id: place.name, name: place.name, country: place.country, countryCode: place.countryCode,
          countrySlug: country.slug, flag: flagEmoji(place.countryCode || country.iso2),
          latitude: place.latitude, longitude: place.longitude, timezone: weather.timezone,
          temperature: current.temperature, feelsLike: current.apparentTemperature, humidity: current.relativeHumidity,
          dewPoint: current.dewPoint, windSpeed: current.windSpeed, windDirection: current.windDirection,
          gusts: current.windGusts, pressure: current.pressure, cloudCover: current.cloudCover,
          precipitation: current.precipitation, weatherCode: current.weatherCode, isDay: current.isDay,
          max: weather.daily[0]?.max ?? null, min: weather.daily[0]?.min ?? null, uvMax: current.uvIndex,
          precipitationSum: null, snowfallSum: null, localTime: current.time, flagged: false,
        }]} alerts={alerts} compact />
      </section>

      {nearby.length > 0 && (
        <section className="mt-10">
          <SectionHeading title={t('weather.nearbyTitle')} description={t('city.nearby')} />
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {nearby.map((city) => (
              <Link
                key={city.name}
                href={`/weather/${country.slug}/${slugify(city.name)}`}
                className="flex items-center gap-2 rounded-xl border border-line/12 bg-panel/30 px-3.5 py-3 text-xs text-muted transition-colors hover:border-accent/40 hover:text-ink"
              >
                <MapPin className="h-3.5 w-3.5 text-accent" />
                <span className="truncate">{city.name}</span>
                <span className="ms-auto text-[10px]">{city.admin1}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
