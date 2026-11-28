'use client';

import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  ArrowUpRight, Crosshair, Minus, MousePointer2, Pause, Play, Plus, RotateCcw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useApp } from '@/components/providers/app-provider';
import {
  COUNTRY_DOTS, getCountryByIso2, getCountryBySlug, getCountryTheme, ISO2_LOCALE,
} from '@/data/countries';
import { countrySlugForPlace } from '@/lib/place';
import { flagEmoji } from '@/lib/utils';
import type { GlobalObservation, Locale, Place } from '@/types';
import type { GlobeControlState, GlobePoint, GlobeSelection } from './earth-scene';

const EarthScene = dynamic(() => import('./earth-scene').then((module) => module.EarthScene), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center">
      <div className="h-48 w-48 animate-pulse rounded-full border border-accent/20 bg-[radial-gradient(circle_at_35%_30%,rgb(var(--accent)/0.3),transparent_65%)]" />
    </div>
  ),
});

function selectionToPlace(selection: GlobeSelection): Place {
  const country = getCountryBySlug(selection.countrySlug) ?? getCountryByIso2(selection.flag ?? '');
  return {
    id: Math.round(selection.latitude * 1000) * 1000 + Math.round(selection.longitude),
    name: selection.name,
    latitude: selection.latitude,
    longitude: selection.longitude,
    country: country?.name ?? selection.name,
    countryCode: country?.iso2 ?? selection.flag ?? '',
    countrySlug: selection.countrySlug,
    timezone: '',
  };
}

export function GlobeView({
  observations,
  mode = 'navigate',
  focus,
  className,
}: {
  observations: GlobalObservation[];
  mode?: 'navigate' | 'dashboard';
  focus?: GlobeSelection | null;
  className?: string;
}) {
  const t = useTranslations();
  const router = useRouter();
  const {
    setCountryTheme, setLocale, themeSlug, activePlace, selectPlace,
  } = useApp();
  const [selection, setSelection] = useState<GlobeSelection | null>(null);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [controls, setControls] = useState<GlobeControlState>({
    zoom: { direction: 'reset', token: 0 },
    autoRotate: true,
  });

  const countryFocus = useMemo<GlobeSelection | null>(() => {
    const country = getCountryBySlug(themeSlug);
    if (!country) return null;
    return {
      kind: 'country', id: country.slug, name: country.name,
      latitude: country.center.latitude, longitude: country.center.longitude,
      countrySlug: country.slug, flag: country.iso2, nativeLocale: country.locale,
    };
  }, [themeSlug]);

  const activeFocus = useMemo<GlobeSelection | null>(() => {
    if (!activePlace) return null;
    const country = getCountryByIso2(activePlace.countryCode) ?? getCountryBySlug(activePlace.countrySlug ?? '');
    return {
      kind: 'city', id: String(activePlace.id), name: activePlace.name,
      latitude: activePlace.latitude, longitude: activePlace.longitude,
      countrySlug: country?.slug ?? countrySlugForPlace(activePlace),
      flag: activePlace.countryCode,
      nativeLocale: country?.locale ?? ISO2_LOCALE[(activePlace.countryCode ?? '').toUpperCase()],
    };
  }, [activePlace]);

  const resolvedFocus = focus ?? (mode === 'dashboard' ? activeFocus ?? countryFocus : countryFocus);
  const activeMarker = selection ?? resolvedFocus;

  const points = useMemo<GlobePoint[]>(() => observations.map((item) => ({
    id: item.id,
    name: item.name,
    latitude: item.latitude,
    longitude: item.longitude,
    temperature: item.temperature,
    country: item.country,
    countrySlug: item.countrySlug,
    flag: item.countryCode,
  })), [observations]);

  const navigate = useCallback((next: GlobeSelection) => {
    const country = getCountryBySlug(next.countrySlug) ?? getCountryByIso2(next.flag ?? '');
    setCountryTheme(
      country?.slug ?? next.countrySlug,
      country ? undefined : { name: next.name, flag: flagEmoji(next.flag ?? '') },
    );
    const nativeLocale = country?.locale
      ?? (next.nativeLocale as Locale | undefined)
      ?? ISO2_LOCALE[(next.flag ?? '').toUpperCase()];
    if (nativeLocale) setLocale(nativeLocale, { auto: true, force: true });

    if (next.kind === 'country') {
      // Dot-only countries have no weather directory yet, so focus them in place.
      if (country) router.push(`/weather/${country.slug}`);
      return;
    }
    selectPlace(selectionToPlace(next), { navigate: true });
  }, [router, selectPlace, setCountryTheme, setLocale]);

  const handleSelect = useCallback((next: GlobeSelection) => {
    setSelection(next);
    if (mode === 'dashboard') selectPlace(selectionToPlace(next), { navigate: false });
    else navigate(next);
  }, [mode, navigate, selectPlace]);

  const zoom = (direction: 'in' | 'out' | 'reset') => {
    setControls((previous) => ({
      ...previous,
      zoom: { direction, token: previous.zoom.token + 1 },
    }));
  };

  const accent = useMemo(() => `rgb(${getCountryTheme(themeSlug).accent})`, [themeSlug]);

  return (
    <div className={`glass noise relative h-[440px] overflow-hidden rounded-[28px] sm:h-[520px] lg:h-[600px] ${className ?? ''}`}>
      <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_50%_45%,transparent_38%,rgb(var(--bg)/0.8)_100%)]" />
      <div
        className="absolute inset-0"
        onPointerEnter={() => setHoverPaused(true)}
        onPointerLeave={() => setHoverPaused(false)}
      >
        <EarthScene
          points={points}
          selection={selection}
          focus={resolvedFocus}
          onSelect={handleSelect}
          accent={accent}
          controls={controls}
          hoverPaused={hoverPaused}
        />
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between p-4 sm:p-5">
        <div className="pointer-events-auto rounded-2xl border border-line/12 bg-bg/55 px-3.5 py-2.5 backdrop-blur-xl">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-accent" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            {t('common.live')} · NASA Blue Marble
          </div>
          <p className="mt-1 text-[10px] text-muted">{t('hero.selectHint')}</p>
        </div>
        <div className="pointer-events-auto hidden rounded-2xl border border-line/12 bg-bg/55 px-3.5 py-2.5 text-[10px] text-muted backdrop-blur-xl sm:block">
          <div className="flex items-center gap-2"><Crosshair className="h-3.5 w-3.5 text-accent2" /> {points.length} {t('hero.locations')}</div>
          <div className="mt-1 flex items-center gap-2">{COUNTRY_DOTS.length} {t('hero.countries')}</div>
          {resolvedFocus && (
            <div className="mt-1 flex items-center gap-1.5 font-semibold text-accent">
              <span aria-hidden="true">{flagEmoji(resolvedFocus.flag ?? '')}</span>
              <span className="max-w-[140px] truncate">{resolvedFocus.name}</span>
              {resolvedFocus.nativeLocale && (
                <span className="rounded border border-line/20 px-1 py-px text-[9px] font-bold uppercase text-muted">
                  {resolvedFocus.nativeLocale}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="absolute end-4 bottom-4 z-20 flex flex-col gap-1.5 sm:end-5 sm:bottom-5">
        {([
          { label: 'Zoom in', icon: Plus, action: () => zoom('in') },
          { label: 'Zoom out', icon: Minus, action: () => zoom('out') },
          { label: 'Reset view', icon: RotateCcw, action: () => zoom('reset') },
          {
            label: controls.autoRotate ? 'Pause rotation' : 'Auto rotate',
            icon: controls.autoRotate ? Pause : Play,
            action: () => setControls((previous) => ({ ...previous, autoRotate: !previous.autoRotate })),
          },
        ] as const).map(({ label, icon: Icon, action }) => (
          <button
            key={label}
            type="button"
            onClick={action}
            aria-label={label}
            title={label}
            className="grid h-9 w-9 place-items-center rounded-xl border border-line/15 bg-bg/65 text-muted backdrop-blur-xl transition-colors hover:border-accent/45 hover:text-accent"
          >
            <Icon className="h-3.5 w-3.5" />
          </button>
        ))}
      </div>

      <div className="absolute inset-x-3 bottom-3 z-20 mx-auto max-w-[calc(100%-5rem)] sm:inset-x-auto sm:bottom-5 sm:start-5 sm:max-w-sm">
        <div className="glass-strong flex items-center gap-3 rounded-2xl p-3 shadow-2xl">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/15 text-lg" aria-hidden="true">
            {activeMarker?.flag ? flagEmoji(activeMarker.flag) : <MousePointer2 className="h-5 w-5 text-accent" />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 truncate text-sm font-bold text-ink">
              <span className="truncate">{activeMarker?.name ?? t('hero.badge')}</span>
              {activeMarker?.nativeLocale && (
                <span className="shrink-0 rounded border border-line/20 px-1 py-px text-[9px] font-bold uppercase tracking-wide text-accent">
                  {activeMarker.nativeLocale}
                </span>
              )}
            </p>
            <p className="truncate font-mono text-[10px] text-muted">
              {activeMarker
                ? `${Math.abs(activeMarker.latitude).toFixed(2)}°${activeMarker.latitude >= 0 ? 'N' : 'S'}, ${Math.abs(activeMarker.longitude).toFixed(2)}°${activeMarker.longitude >= 0 ? 'E' : 'W'}`
                : t('hero.selectHint')}
            </p>
          </div>
          {selection && (
            <Button
              size="sm"
              onClick={() => handleSelect(selection)}
              className="shrink-0"
            >
              {t('common.more')} <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          )}
          {selection && (
            <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => setSelection(null)} aria-label="Clear selection">
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
