'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { ArrowUpRight, ChevronRight, CloudRain, Globe2, MapPin, Thermometer, ThermometerSnowflake, Wind } from 'lucide-react';
import { SectionHeading } from '@/components/layout/section-heading';
import { ObservationCard } from '@/components/weather/observation-card';
import { AlertsList } from '@/components/weather/alerts-list';
import { WeatherStat } from '@/components/weather/weather-stat';
import { ScenicCountryPanel } from '@/components/weather/scenic-country-panel';
import { WeatherMapLazy } from '@/components/map/weather-map-lazy';
import { DailyChart, HourlyChart } from '@/components/charts/forecast-charts';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/components/providers/app-provider';
import { flagEmoji, formatLocalTime, formatTemp, round, slugify } from '@/lib/utils';
import type { CountryConfig, GlobalObservation, WeatherAlert, WeatherBundle } from '@/types';

export function CountryView({
  country,
  observations,
  countryDataset,
  bundle,
  alerts,
}: {
  country: CountryConfig;
  observations: GlobalObservation[];
  countryDataset: GlobalObservation[];
  bundle: WeatherBundle | null;
  alerts: WeatherAlert[];
}) {
  const t = useTranslations();
  const { unit, locale } = useApp();
  const temps = observations.map((item) => item.temperature);
  const hottest = observations.reduce<(GlobalObservation | null)>((best, item) => (!best || item.temperature > best.temperature ? item : best), null);
  const coldest = observations.reduce<(GlobalObservation | null)>((best, item) => (!best || item.temperature < best.temperature ? item : best), null);
  const wettest = observations.reduce<(GlobalObservation | null)>((best, item) => (!best || item.precipitation > best.precipitation ? item : best), null);
  const timezone = bundle?.timezone ?? observations[0]?.timezone ?? 'UTC';

  return (
    <div className="mx-auto max-w-[1500px] px-4 py-8 sm:px-6 lg:px-9">
      <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-[11px] text-muted" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-accent">{t('nav.home')}</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/countries" className="hover:text-accent">{t('nav.countries')}</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-ink">{country.name}</span>
      </nav>

      <section className="glass noise relative overflow-hidden rounded-3xl p-6 sm:p-9">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-accent/15 blur-[100px]" />
        <div className="relative flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="grid h-14 w-16 shrink-0 place-items-center rounded-2xl border border-accent/25 bg-accent/10 text-4xl shadow-[0_18px_45px_-22px_rgb(var(--glow)/0.95)]" aria-hidden="true">
                {flagEmoji(country.iso2)}
              </span>
              <div>
                <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-ink sm:text-5xl">{country.name}</h1>
                <p className="mt-1 text-sm text-accent">{country.nativeName}</p>
              </div>
            </div>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">{country.summary ?? t('country.about')}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge tone="accent"><Globe2 className="h-3 w-3" />{country.region}</Badge>
              <Badge tone="neutral">{t('country.localTime')} {formatLocalTime(bundle?.current.time ?? observations[0]?.localTime, timezone, locale)}</Badge>
              <Badge tone="neutral">{t('country.citiesCount', { count: country.cities.length })}</Badge>
              <Badge tone="neutral">{country.locale.toUpperCase()}</Badge>
            </div>
          </div>
          <div className="rounded-2xl border border-accent/20 bg-accent/5 p-5 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">{t('weather.current')}</p>
            <p className="mt-2 font-[family-name:var(--font-display)] text-5xl font-bold text-ink">{formatTemp(temps.length ? temps.reduce((a, b) => a + b, 0) / temps.length : bundle?.current.temperature, unit)}</p>
            <p className="mt-1 text-[11px] text-muted">{t('country.overview')}</p>
            <div className="mt-3 flex gap-1">
              {[
                country.theme.primary ?? country.theme.accent,
                country.theme.secondary ?? country.theme.accent2,
                country.theme.accent,
                country.theme.accent2,
              ].map((color, index) => (
                <span key={index} className="h-1 w-8 rounded-full" style={{ background: `rgb(${color})` }} />
              ))}
            </div>
          </div>
        </div>
        <p className="relative mt-5 border-t border-line/10 pt-4 text-[10px] text-muted">{t('country.themeNote')}</p>
      </section>

      <section className="mt-8">
        <SectionHeading title={t('scenery.title')} description={t('scenery.landmarks')} />
        <ScenicCountryPanel key={country.slug} slug={country.slug} />
      </section>

      <section className="mt-8">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <WeatherStat icon={Thermometer} label={t('country.hottestCity')} value={hottest ? `${hottest.flag} ${hottest.name}` : '—'} detail={hottest ? formatTemp(hottest.temperature, unit) : undefined} />
          <WeatherStat icon={ThermometerSnowflake} label={t('country.coldestCity')} value={coldest ? `${coldest.flag} ${coldest.name}` : '—'} detail={coldest ? formatTemp(coldest.temperature, unit) : undefined} />
          <WeatherStat icon={CloudRain} label={t('country.rainyCity')} value={wettest ? `${wettest.flag} ${wettest.name}` : '—'} detail={wettest ? `${round(wettest.precipitation, 1)} mm` : undefined} />
          <WeatherStat icon={Wind} label={t('weather.wind')} value={observations.length ? `${round(Math.max(...observations.map((item) => item.windSpeed)), 0)} km/h` : '—'} detail={t('common.live')} />
        </div>
      </section>

      <section className="mt-10">
        <SectionHeading title={t('country.majorCities')} description={t('country.weatherNow')} />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {observations.map((observation, index) => <ObservationCard key={observation.id} observation={observation} index={index} />)}
          {observations.length === 0 && country.cities.map((city) => (
            <Link
              key={city.name}
              href={`/weather/${country.slug}/${slugify(city.name)}`}
              className="glass flex items-center justify-between rounded-2xl p-4 text-sm text-ink transition-colors hover:border-accent/40"
            >
              <span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4 text-accent" />{city.name}</span>
              <ArrowUpRight className="h-4 w-4 text-muted" />
            </Link>
          ))}
        </div>
      </section>

      {bundle && (
        <section className="mt-10">
          <SectionHeading title={t('country.forecast')} description={bundle.source} />
          <div className="grid gap-4 lg:grid-cols-2">
            <DailyChart days={bundle.daily} timezone={bundle.timezone} />
            <HourlyChart hours={bundle.hourly} timezone={bundle.timezone} />
          </div>
        </section>
      )}

      <section className="mt-10">
        <SectionHeading title={t('nav.map')} description={t('map.subtitle')} href="/map" linkLabel={t('common.viewAll')} />
        <WeatherMapLazy observations={countryDataset} compact />
      </section>

      <section className="mt-10 grid gap-6 lg:grid-cols-2">
        <div>
          <SectionHeading title={t('weather.alertsTitle')} description={t('alerts.derivedNote')} href="/alerts" linkLabel={t('common.viewAll')} />
          <AlertsList alerts={alerts} limit={5} />
        </div>
        <div>
          <SectionHeading title={t('city.allCities')} />
          <div className="grid gap-2 sm:grid-cols-2">
            {country.cities.map((city) => (
              <Link
                key={city.name}
                href={`/weather/${country.slug}/${slugify(city.name)}`}
                className="flex items-center justify-between rounded-xl border border-line/12 bg-panel/30 px-3.5 py-3 text-xs text-muted transition-colors hover:border-accent/40 hover:text-ink"
              >
                <span>{flagEmoji(country.iso2)} {city.name}{city.admin1 ? ` · ${city.admin1}` : ''}</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
