'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { ArrowRight, Clock3, Compass, Globe2, Loader2, MapPin, Search, X } from 'lucide-react';
import { countryForPlace } from '@/lib/place';
import { ISO2_LOCALE } from '@/data/countries';
import { useApp } from '@/components/providers/app-provider';
import { cn, flagEmoji } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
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

export function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (value: boolean) => void }) {
  const t = useTranslations('search');
  const { locale, selectPlace } = useApp();
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [active, setActive] = useState(0);
  const [recent, setRecent] = useState<NormalizedPlace[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 240);
    return () => clearTimeout(timer);
  }, [query]);

  /* Recent searches live in browser storage and are loaded when the dialog opens. */
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!open) return;
    try {
      const raw = window.localStorage.getItem(RECENT_KEY);
      if (raw) setRecent((JSON.parse(raw) as NormalizedPlace[]).slice(0, 5));
    } catch { /* ignore corrupt local storage */ }
    setActive(0);
  }, [open]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const { data, isFetching, error } = useQuery({
    queryKey: ['geocode', debounced, locale],
    queryFn: () => fetchPlaces(debounced, locale),
    enabled: open,
    staleTime: 5 * 60 * 1000,
  });

  const results = useMemo(() => {
    if (debounced.length >= 2) return data?.places ?? [];
    return recent.length ? recent : data?.places ?? [];
  }, [debounced, data, recent]);

  const safeActive = Math.min(active, Math.max(0, results.length - 1));

  const remember = useCallback((place: NormalizedPlace) => {
    setRecent((previous) => {
      const next = [place, ...previous.filter((item) => item.id !== place.id)].slice(0, 6);
      try { window.localStorage.setItem(RECENT_KEY, JSON.stringify(next)); } catch { /* no storage */ }
      return next;
    });
  }, []);

  const select = useCallback((place: NormalizedPlace) => {
    remember(place);
    selectPlace(place);
    onOpenChange(false);
    setQuery('');
  }, [remember, selectPlace, onOpenChange]);

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((value) => Math.min(value + 1, Math.max(0, results.length - 1)));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((value) => Math.max(0, value - 1));
    } else if (event.key === 'Enter' && results[safeActive]) {
      event.preventDefault();
      select(results[safeActive] as NormalizedPlace);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-bg/85 backdrop-blur-xl" />
        <Dialog.Content
          className="glass-strong fixed left-1/2 top-[6vh] z-[71] flex max-h-[86vh] w-[calc(100%-1.5rem)] max-w-2xl -translate-x-1/2 flex-col overflow-hidden rounded-3xl shadow-[0_40px_120px_-30px_rgba(0,0,0,0.95)]"
          aria-describedby={undefined}
        >
          <Dialog.Title className="sr-only">{t('label')}</Dialog.Title>
          <div className="flex items-center gap-3 border-b border-line/12 px-5 py-4">
            <Search className="h-5 w-5 shrink-0 text-accent" />
            <input
              autoFocus
              value={query}
              onChange={(event) => { setQuery(event.target.value); setActive(0); }}
              onKeyDown={onKeyDown}
              placeholder={t('placeholder')}
              className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-muted/70"
              aria-label={t('label')}
            />
            {isFetching ? <Loader2 className="h-4 w-4 animate-spin text-accent" /> : (
              <Dialog.Close asChild>
                <button className="rounded-lg p-1.5 text-muted hover:bg-accent/10 hover:text-ink" aria-label={t('close')}>
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            )}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            <div className="mb-2 flex items-center justify-between px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-muted">
              <span>{debounced.length >= 2 ? t('resultCount', { count: results.length }) : recent.length ? t('recent') : t('popular')}</span>
              <span className="hidden font-normal normal-case tracking-normal sm:block">{t('hint')}</span>
            </div>

            {isFetching && !data && (
              <div className="space-y-2 px-2">{[0, 1, 2, 3].map((item) => <Skeleton key={item} className="h-14 w-full" />)}</div>
            )}

            {error && <p className="px-3 py-8 text-center text-sm text-red-300">{t('noResults')}</p>}

            {!isFetching && !error && results.length === 0 && (
              <p className="px-3 py-10 text-center text-sm text-muted">{t('noResults')}</p>
            )}

            <ul className="space-y-1" role="listbox">
              {results.map((place, index) => {
                const nativeLocale = countryForPlace(place)?.locale ?? ISO2_LOCALE[(place.countryCode ?? '').toUpperCase()];
                return (
                  <li key={`${place.id}-${index}`} role="option" aria-selected={index === safeActive}>
                    <button
                      onMouseEnter={() => setActive(index)}
                      onClick={() => select(place)}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-start transition-colors',
                        index === safeActive ? 'border-accent/40 bg-accent/10' : 'border-transparent hover:bg-panel/60',
                      )}
                    >
                      <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-panel/70 text-lg" aria-hidden="true">
                        {flagEmoji(place.countryCode)}
                        {place.isCountry && <Globe2 className="absolute -bottom-1 -end-1 h-3.5 w-3.5 rounded-full bg-panel text-accent" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold text-ink">{place.name}</span>
                          {place.nativeName && <span className="truncate text-xs text-accent/80">{place.nativeName}</span>}
                          <span className="rounded-md border border-line/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-muted">
                            {t(place.isCountry ? 'country' : place.region ? 'region' : 'city')}
                          </span>
                        </span>
                        <span className="mt-0.5 flex items-center gap-1.5 truncate text-[11px] text-muted">
                          {place.isCountry ? <Compass className="h-3 w-3" /> : <MapPin className="h-3 w-3" />}
                          {[place.region, place.country].filter(Boolean).join(', ')}
                          {nativeLocale && <span className="text-accent/60">· {nativeLocale.toUpperCase()}</span>}
                          <span className="font-mono text-[10px] text-muted/70">
                            {place.latitude.toFixed(2)}, {place.longitude.toFixed(2)}
                          </span>
                        </span>
                      </span>
                      {recent.some((item) => item.id === place.id) && <Clock3 className="h-3.5 w-3.5 shrink-0 text-muted" />}
                      <ArrowRight className={cn('h-4 w-4 shrink-0 transition-colors', index === safeActive ? 'text-accent' : 'text-muted/40')} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="flex items-center justify-between border-t border-line/10 px-5 py-3 text-[10px] text-muted">
            <span>{t('hint')}</span>
            <span className="hidden sm:inline">{data?.source ?? 'Open-Meteo Geocoding'}</span>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
