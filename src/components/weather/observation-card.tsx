'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { ArrowUpRight, Clock3, Wind } from 'lucide-react';
import { useApp } from '@/components/providers/app-provider';
import { WeatherIcon } from '@/components/weather/weather-icon';
import { getCountryBySlug } from '@/data/countries';
import { formatLocalTime, formatTemp, slugify, tempUnit } from '@/lib/utils';
import { weatherLabel } from '@/lib/weather-codes';
import type { GlobalObservation } from '@/types';

export function ObservationCard({ observation, index = 0 }: { observation: GlobalObservation; index?: number }) {
  const t = useTranslations();
  const { unit, locale, setCountryTheme, setLocale } = useApp();
  const country = getCountryBySlug(observation.countrySlug);
  const href = `/weather/${observation.countrySlug}/${slugify(observation.name)}`;

  const handleClick = () => {
    if (country) { setCountryTheme(country.slug); setLocale(country.locale, { auto: true }); }
  };

  return (
    <Link
      href={href}
      onClick={handleClick}
      className="glass group relative flex min-w-[210px] flex-1 flex-col overflow-hidden rounded-2xl p-4 transition-all duration-300 hover:-translate-y-1 hover:border-accent/40 hover:shadow-[0_24px_60px_-30px_rgb(var(--glow)/0.9)]"
      style={{ animationDelay: `${index * 45}ms` }}
    >
      <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-accent/10 blur-2xl transition-opacity group-hover:opacity-100 opacity-0" />
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-ink">{observation.flag} {observation.name}</p>
          <p className="truncate text-[11px] text-muted">{observation.country}</p>
        </div>
        <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition-colors group-hover:text-accent" />
      </div>
      <div className="mt-4 flex items-end justify-between gap-2">
        <div>
          <p className="text-3xl font-semibold tracking-tight text-ink">{formatTemp(observation.temperature, unit)}</p>
          <p className="mt-1 flex items-center gap-1.5 text-[10px] text-muted">
            <WeatherIcon code={observation.weatherCode} isDay={observation.isDay} size={14} />
            <span className="truncate">{t(`conditions.${observation.weatherCode}`, { fallback: weatherLabel(observation.weatherCode) })}</span>
          </p>
        </div>
        <div className="text-end text-[10px] text-muted">
          <p className="inline-flex items-center gap-1"><Clock3 className="h-3 w-3" />{formatLocalTime(observation.localTime, observation.timezone, locale)}</p>
          <p className="mt-1 inline-flex items-center gap-1"><Wind className="h-3 w-3" />{Math.round(observation.windSpeed)} km/h</p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-line/10 pt-2.5 text-[10px] text-muted">
        <span>H {formatTemp(observation.max, unit)} · L {formatTemp(observation.min, unit)}</span>
        <span className="text-accent">{tempUnit(unit)}</span>
      </div>
    </Link>
  );
}
