'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { ArrowUpRight, Search } from 'lucide-react';
import { COUNTRIES } from '@/data/countries';
import { useApp } from '@/components/providers/app-provider';
import { observationToPlace } from '@/lib/place';
import { flagEmoji, formatTemp } from '@/lib/utils';
import type { GlobalObservation } from '@/types';

export function CountryGrid({ observations, limit = 12, searchable = false }: {
  observations: GlobalObservation[];
  limit?: number;
  searchable?: boolean;
}) {
  const nav = useTranslations('nav');
  const tc = useTranslations('country');
  const { unit, selectPlace, setCountryTheme, setLocale } = useApp();
  const pathname = usePathname();
  const [query, setQuery] = useState('');

  const countries = COUNTRIES.slice(0, limit).map((country) => {
    const cities = observations.filter((item) => item.countryCode === country.iso2);
    const temps = cities.map((item) => item.temperature);
    return {
      ...country,
      temperature: temps.length ? temps.reduce((a, b) => a + b, 0) / temps.length : null,
      cityCount: cities.length,
    };
  }).filter((country) => {
    if (!query.trim()) return true;
    const needle = query.trim().toLocaleLowerCase();
    return [country.name, country.nativeName, country.slug, country.region]
      .some((value) => value.toLocaleLowerCase().includes(needle));
  });

  return (
    <div>
      {searchable && (
        <div className="mb-5 flex items-center gap-3 rounded-2xl border border-line/12 bg-panel/35 px-4 py-3">
          <Search className="h-4 w-4 text-accent" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={nav('searchPlaceholder')}
            className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted/70"
            aria-label={nav('searchPlaceholder')}
          />
          <span className="whitespace-nowrap font-mono text-[10px] text-muted">{countries.length}</span>
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {countries.map((country) => (
        <Link
          key={country.slug}
          href={`/weather/${country.slug}`}
          onClick={(event) => {
            if (pathname === '/') {
              event.preventDefault();
              const representative = observations.find((item) => item.countryCode === country.iso2);
              if (representative) selectPlace(observationToPlace(representative), { navigate: false });
              else {
                setCountryTheme(country.slug);
                setLocale(country.locale, { auto: true });
              }
            } else {
              setCountryTheme(country.slug);
              setLocale(country.locale, { auto: true });
            }
          }}
          className="group relative overflow-hidden rounded-2xl border border-line/12 bg-panel/35 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-accent/40"
        >
          <div
            className="absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-25 blur-3xl transition-opacity group-hover:opacity-60"
            style={{ background: `radial-gradient(circle, rgb(${country.theme.accent}), transparent 70%)` }}
          />
          <div className="relative flex items-start justify-between">
            <span className="grid h-10 w-12 place-items-center overflow-hidden rounded-lg border border-line/15 bg-bg/45 text-2xl shadow-[0_8px_24px_-12px_rgb(var(--glow)/0.9)]" aria-hidden="true">
              {flagEmoji(country.iso2)}
            </span>
            <ArrowUpRight className="h-4 w-4 text-muted transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
          </div>
          <p className="relative mt-3 truncate text-sm font-bold text-ink">{country.name}</p>
          <p className="relative truncate text-[11px] text-accent/80">{country.nativeName}</p>
          <div className="relative mt-3 flex items-end justify-between border-t border-line/10 pt-2.5">
            <span className="text-[10px] text-muted">
              {country.cityCount > 0 ? tc('citiesCount', { count: country.cityCount }) : country.region}
            </span>
            <span className="font-[family-name:var(--font-display)] text-sm font-bold text-ink">
              {formatTemp(country.temperature, unit)}
            </span>
          </div>
          <div className="relative mt-2 flex gap-1">
            {[
              country.theme.primary ?? country.theme.accent,
              country.theme.secondary ?? country.theme.accent2,
              country.theme.accent,
              country.theme.accent2,
            ].map((color, index) => (
              <span key={index} className="h-1 flex-1 rounded-full opacity-70" style={{ background: `rgb(${color})` }} />
            ))}
          </div>
        </Link>
      ))}
      </div>
    </div>
  );
}
