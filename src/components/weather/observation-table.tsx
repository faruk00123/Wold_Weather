'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { ArrowDown, ArrowUp, Search } from 'lucide-react';
import { useApp } from '@/components/providers/app-provider';
import { getCountryBySlug } from '@/data/countries';
import { cn, formatLocalTime, formatTemp, slugify } from '@/lib/utils';
import type { GlobalObservation } from '@/types';

type SortKey = 'temperature' | 'humidity' | 'windSpeed' | 'precipitation' | 'uvMax' | 'pressure';

const COLUMNS: Array<{ key: SortKey; label: string }> = [
  { key: 'temperature', label: 'weather.current' },
  { key: 'humidity', label: 'weather.humidity' },
  { key: 'windSpeed', label: 'weather.wind' },
  { key: 'precipitation', label: 'weather.precipitation' },
  { key: 'uvMax', label: 'weather.uvIndex' },
  { key: 'pressure', label: 'weather.pressure' },
];

export function ObservationTable({ observations }: { observations: GlobalObservation[] }) {
  const t = useTranslations();
  const { unit, locale, setCountryTheme, setLocale } = useApp();
  const [sort, setSort] = useState<SortKey>('temperature');
  const [descending, setDescending] = useState(true);
  const [query, setQuery] = useState('');

  const rows = useMemo(() => observations
    .filter((item) => {
      const needle = query.trim().toLocaleLowerCase();
      return !needle || [item.name, item.country, item.countryCode].some((value) => value.toLocaleLowerCase().includes(needle));
    })
    .sort((a, b) => {
      const av = (a[sort] ?? -Infinity) as number;
      const bv = (b[sort] ?? -Infinity) as number;
      return descending ? bv - av : av - bv;
    }), [observations, sort, descending, query]);

  const format = (key: SortKey, value: number | null) => {
    if (value == null) return '—';
    if (key === 'temperature') return formatTemp(value, unit);
    if (key === 'humidity') return `${Math.round(value)}%`;
    if (key === 'windSpeed') return `${Math.round(value)} km/h`;
    if (key === 'precipitation') return `${value.toFixed(1)} mm`;
    if (key === 'uvMax') return value.toFixed(1);
    return `${Math.round(value)} hPa`;
  };

  return (
    <div className="glass overflow-hidden rounded-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/12 p-4">
        <div className="flex items-center gap-2 rounded-xl border border-line/12 bg-panel/30 px-3 py-2">
          <Search className="h-3.5 w-3.5 text-accent" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('nav.searchPlaceholder')}
            className="w-44 bg-transparent text-xs text-ink outline-none placeholder:text-muted/70 sm:w-64"
            aria-label={t('nav.searchPlaceholder')}
          />
        </div>
        <span className="text-[10px] text-muted">{rows.length} {t('hero.locations')}</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-start text-xs">
          <thead>
            <tr className="border-b border-line/10 text-[10px] uppercase tracking-wider text-muted">
              <th className="px-4 py-3 text-start font-semibold">{t('rankings.location')}</th>
              {COLUMNS.map(({ key, label }) => (
                <th key={key} className="px-3 py-3 text-end font-semibold">
                  <button
                    onClick={() => { if (sort === key) setDescending((value) => !value); else { setSort(key); setDescending(true); } }}
                    className="inline-flex items-center gap-1 transition-colors hover:text-accent"
                  >
                    {t(label)}
                    {sort === key && (descending ? <ArrowDown className="h-3 w-3 text-accent" /> : <ArrowUp className="h-3 w-3 text-accent" />)}
                  </button>
                </th>
              ))}
              <th className="px-4 py-3 text-end font-semibold">{t('rankings.localTime')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const country = getCountryBySlug(row.countrySlug);
              return (
                <tr key={row.id} className={cn('border-b border-line/[0.06] transition-colors hover:bg-accent/[0.04]')}>
                  <td className="px-4 py-2.5">
                    <Link
                      href={`/weather/${row.countrySlug}/${slugify(row.name)}`}
                      onClick={() => { if (country) { setCountryTheme(country.slug); setLocale(country.locale, { auto: true }); } }}
                      className="font-semibold text-ink hover:text-accent"
                    >
                      {row.flag} {row.name} <span className="font-normal text-muted">· {row.country}</span>
                    </Link>
                  </td>
                  {COLUMNS.map(({ key }) => <td key={key} className="px-3 py-2.5 text-end font-mono text-[11px] text-muted">{format(key, row[key])}</td>)}
                  <td className="px-4 py-2.5 text-end font-mono text-[11px] text-muted">{formatLocalTime(row.localTime, row.timezone, locale)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
