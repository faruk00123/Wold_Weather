'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import {
  ArrowRight, Clock3, Compass, Loader2, MapPin, Search, X,
} from 'lucide-react';
import { useApp } from '@/components/providers/app-provider';
import { ISO2_LOCALE } from '@/data/countries';
import { countryForPlace } from '@/lib/place';
import { cn, flagEmoji } from '@/lib/utils';
import { popularPlaces } from '@/services/geocoding';
import type { NormalizedPlace } from '@/types';

interface SearchPayload {
  places: NormalizedPlace[];
  query: string;
  source: string;
}

const RECENT_KEY = 'wv_recent_places';

async function fetchPlaces(query: string, lang: string): Promise<SearchPayload> {
  const response = await fetch(`/api/geocode?q=${encodeURIComponent(query)}&lang=${lang}`);
  if (!response.ok) throw new Error('Search failed');
  return response.json();
}

/** Inline multilingual search with live Open-Meteo suggestions and keyboard navigation. */
export function GlobalSearchBar({ className }: { className?: string }) {
  const t = useTranslations('search');
  const { locale, selectPlace } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [recent, setRecent] = useState<NormalizedPlace[]>([]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query.trim()), 220);
    return () => window.clearTimeout(timer);
  }, [query]);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(RECENT_KEY);
      if (raw) setRecent((JSON.parse(raw) as NormalizedPlace[]).slice(0, 5));
    } catch { /* ignore corrupt local storage */ }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

  const { data, isFetching } = useQuery({
    queryKey: ['geocode', debounced, locale],
    queryFn: () => fetchPlaces(debounced, locale),
    enabled: open && debounced.length >= 2,
    staleTime: 5 * 60 * 1000,
  });

  const popular = useMemo(() => popularPlaces(), []);
  const results = debounced.length >= 2
    ? data?.places ?? []
    : recent.length ? recent : popular;
  const safeActive = Math.min(active, Math.max(0, results.length - 1));

  const remember = (place: NormalizedPlace) => {
    const next = [place, ...recent.filter((item) => item.id !== place.id)].slice(0, 6);
    setRecent(next);
    try { window.localStorage.setItem(RECENT_KEY, JSON.stringify(next)); } catch { /* no storage */ }
  };

  const choose = (place: NormalizedPlace) => {
    remember(place);
    selectPlace(place);
    setOpen(false);
    setQuery('');
    setActive(0);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
      setActive((value) => Math.min(value + 1, Math.max(0, results.length - 1)));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((value) => Math.max(0, value - 1));
    } else if (event.key === 'Enter' && results[safeActive]) {
      event.preventDefault();
      choose(results[safeActive] as NormalizedPlace);
    } else if (event.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <div className={cn(
        'flex h-11 items-center gap-2.5 rounded-2xl border px-3 shadow-[0_12px_36px_-28px_rgb(0_0_0/0.9)] transition-all',
        open
          ? 'border-accent/55 bg-panel/80 ring-2 ring-accent/15'
          : 'border-line/18 bg-panel/55 hover:border-accent/40 hover:bg-panel/70',
      )}
      >
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-accent/12 text-accent">
          <Search className="h-3.5 w-3.5" />
        </span>
        <input
          value={query}
          onChange={(event) => { setQuery(event.target.value); setActive(0); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder={t('placeholder')}
          aria-label={t('label')}
          className="min-w-0 flex-1 bg-transparent text-[13px] font-medium text-ink outline-none placeholder:font-normal placeholder:text-muted/80"
        />
        {isFetching ? (
          <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-accent" />
        ) : query ? (
          <button
            type="button"
            onClick={() => { setQuery(''); setActive(0); }}
            className="rounded-md p-1 text-muted hover:text-ink"
            aria-label={t('close')}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : (
          <kbd className="hidden shrink-0 rounded-md border border-line/20 bg-bg/70 px-1.5 py-0.5 font-mono text-[10px] text-muted sm:block">⌘K</kbd>
        )}
      </div>

      {open && (
        <div className="glass-strong absolute inset-x-0 top-[calc(100%+0.5rem)] z-[65] max-h-[70vh] overflow-hidden rounded-2xl border border-line/18 shadow-[0_30px_90px_-30px_rgba(0,0,0,0.95)]">
          <div className="flex items-center justify-between border-b border-line/10 px-3.5 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
            <span>{debounced.length >= 2 ? t('resultCount', { count: results.length }) : recent.length ? t('recent') : t('popular')}</span>
            <span className="hidden font-normal normal-case tracking-normal sm:inline">{t('hint')}</span>
          </div>

          <div className="max-h-[52vh] overflow-y-auto p-2">
            {debounced.length >= 2 && isFetching && !data && (
              <div className="space-y-1.5 px-1">{[0, 1, 2].map((item) => <div key={item} className="h-12 animate-pulse rounded-xl bg-panel/50" />)}</div>
            )}

            {debounced.length >= 2 && !isFetching && results.length === 0 && (
              <p className="px-3 py-6 text-center text-xs text-muted">{t('noResults')}</p>
            )}

            <ul role="listbox" aria-label={t('label')} className="space-y-0.5">
              {results.slice(0, 8).map((place, index) => {
                const country = countryForPlace(place);
                const nativeLocale = country?.locale ?? ISO2_LOCALE[(place.countryCode ?? '').toUpperCase()] ?? '';
                const nativeName = country?.nativeName ?? place.nativeName;
                return (
                  <li key={`${place.id}-${index}`} role="option" aria-selected={index === safeActive}>
                    <button
                      type="button"
                      onMouseEnter={() => setActive(index)}
                      onClick={() => choose(place)}
                      className={cn(
                        'flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40',
                        index === safeActive ? 'bg-accent/12 ring-1 ring-inset ring-accent/20' : 'hover:bg-panel/70',
                      )}
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-line/12 bg-panel/70 text-lg" aria-hidden="true">
                        {flagEmoji(place.countryCode)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex min-w-0 items-center gap-1.5">
                          <span className="truncate text-[13px] font-semibold text-ink">{place.name}</span>
                          {place.isCountry && (
                            <span className="shrink-0 rounded border border-accent/25 bg-accent/10 px-1 py-px text-[8px] font-bold uppercase tracking-wider text-accent">
                              {t('country')}
                            </span>
                          )}
                          {nativeLocale && (
                            <span className="shrink-0 rounded border border-line/15 px-1 py-px text-[8px] font-bold uppercase tracking-wider text-muted">
                              {nativeLocale.toUpperCase()}
                            </span>
                          )}
                        </span>
                        <span className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-muted">
                          {place.isCountry ? <Compass className="h-3 w-3" /> : <MapPin className="h-3 w-3" />}
                          {[place.region, place.country].filter(Boolean).join(', ')}
                          <span className="font-mono text-[10px] text-muted/70">{place.latitude.toFixed(1)}, {place.longitude.toFixed(1)}</span>
                        </span>
                        {nativeName && nativeName !== place.name && (
                          <span className="mt-0.5 block truncate text-[10px] font-medium text-accent/80">{nativeName}</span>
                        )}
                      </span>
                      {recent.some((item) => item.id === place.id) && <Clock3 className="h-3 w-3 shrink-0 text-muted" />}
                      <ArrowRight className={cn('h-3.5 w-3.5 shrink-0', index === safeActive ? 'text-accent' : 'text-muted/40')} />
                    </button>
                  </li>
                );
              })}
            </ul>

            {debounced.length < 2 && recent.length === 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5 border-t border-line/10 px-2 pt-3">
                {popular.slice(0, 6).map((place) => (
                  <button
                    key={place.id}
                    type="button"
                    onClick={() => choose(place)}
                    className="rounded-full border border-line/15 bg-panel/40 px-2.5 py-1 text-[10px] text-muted transition-colors hover:border-accent/40 hover:text-ink"
                  >
                    {flagEmoji(place.countryCode)} {place.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
