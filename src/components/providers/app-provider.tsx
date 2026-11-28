'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  COUNTRY_DOTS, getCountryByIso2, getCountryBySlug, getCountryTheme, ISO2_LOCALE,
  NEUTRAL_THEME, slugifyCountry,
} from '@/data/countries';
import { LOCALE_COOKIE, LOCALE_LABELS, LOCALE_LOCK_COOKIE, THEME_COOKIE, isRtl } from '@/i18n/config';
import { countryForPlace, normalizedToPlace, placeKey } from '@/lib/place';
import { cityHrefForPlace } from '@/lib/place';
import { flagEmoji } from '@/lib/utils';
import type {
  Locale, NormalizedPlace, Place, ThemeTokens, Unit, WindUnit,
} from '@/types';

interface AppState {
  locale: Locale;
  setLocale: (locale: Locale, options?: { auto?: boolean; force?: boolean }) => void;
  /** Language of the currently focused country, or EN for the global observatory. */
  nativeLocale: Locale;
  nativeLanguageLabel: string;
  unit: Unit;
  setUnit: (unit: Unit) => void;
  windUnit: WindUnit;
  setWindUnit: (unit: WindUnit) => void;
  themeSlug: string;
  setCountryTheme: (slug: string, label?: { name: string; flag: string }) => void;
  themeName: string;
  themeFlag: string;
  activePlace: Place | null;
  selectPlace: (place: Place | NormalizedPlace, options?: { navigate?: boolean; syncCountry?: boolean }) => void;
  favorites: Place[];
  toggleFavorite: (place: Place) => void;
  isFavorite: (place: Place) => boolean;
  resetGlobal: () => void;
}

const AppContext = createContext<AppState | null>(null);
const UNIT_COOKIE = 'wv_unit';
const WIND_UNIT_COOKIE = 'wv_wind_unit';
const PLACE_KEY = 'wv_active_place';
const FAVORITES_KEY = 'wv_favorites';
let themeTimer: number | undefined;

function readCookie(name: string) {
  if (typeof document === 'undefined') return '';
  const found = document.cookie.split('; ').find((row) => row.startsWith(`${name}=`));
  return found ? decodeURIComponent(found.split('=').slice(1).join('=')) : '';
}

function writeCookie(name: string, value: string) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
}

function clearCookie(name: string) {
  document.cookie = `${name}=; path=/; max-age=0; samesite=lax`;
}

function animateThemeChange() {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;
  root.classList.remove('wv-theme-shift');
  // Force a reflow so repeated country changes restart the transition.
  void root.offsetWidth;
  root.classList.add('wv-theme-shift');
  window.clearTimeout(themeTimer);
  themeTimer = window.setTimeout(() => root.classList.remove('wv-theme-shift'), 720);
}

function applyTheme(theme: ThemeTokens, name: string, animate = false) {
  const root = document.documentElement;
  const tokens: Record<string, string | undefined> = {
    'theme-primary': theme.primary ?? theme.accent,
    'theme-secondary': theme.secondary ?? theme.accent2,
    'theme-accent': theme.accent,
    'theme-background': theme.deep,
    'theme-surface': theme.surface ?? theme.deep,
    'theme-surface-tint': theme.surface ?? '15 23 42',
    'theme-border': theme.border ?? '148 176 214',
    'theme-glow': theme.glow,
    'theme-chart': theme.chart ?? theme.accent,
    accent: theme.accent,
    accent2: theme.accent2,
    deep: theme.deep,
    glow: theme.glow,
  };
  if (animate) animateThemeChange();
  Object.entries(tokens).forEach(([key, value]) => {
    if (value) root.style.setProperty(`--${key}`, value);
  });
  root.style.setProperty('--theme-name', name);
  root.dataset.theme = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

function themeLabel(slug: string) {
  const normalized = slug.trim().toLowerCase();
  const code = slug.trim().toUpperCase();
  const country = getCountryBySlug(slug)
    ?? getCountryByIso2(slug)
    ?? COUNTRY_DOTS.find((dot) => dot.slug === normalized || dot.iso2 === code);
  return {
    name: country?.name ?? (slug === 'earth' ? 'Global EN' : slug.replace(/-/g, ' ')),
    flag: country ? flagEmoji(country.iso2) : '🌐',
  };
}

function labelForPlace(place: Place) {
  const country = countryForPlace(place);
  return {
    name: country?.name ?? place.country ?? 'Selected region',
    flag: flagEmoji(place.countryCode || country?.iso2 || ''),
  };
}

export function AppProviders({
  children,
  initialLocale,
}: {
  children: React.ReactNode;
  initialLocale: Locale;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: { staleTime: 5 * 60 * 1000, refetchOnWindowFocus: false, retry: 1 },
    },
  }));
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [localeLocked, setLocaleLocked] = useState(false);
  const [unit, setUnitState] = useState<Unit>('celsius');
  const [windUnit, setWindUnitState] = useState<WindUnit>('kmh');
  const [themeSlug, setThemeSlug] = useState('earth');
  const [theme, setTheme] = useState(themeLabel('earth'));
  const [activePlace, setActivePlaceState] = useState<Place | null>(null);
  const [favorites, setFavorites] = useState<Place[]>([]);

  /* Cookie-backed preferences can only be read on the client; the server supplies the initial locale. */
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const storedTheme = readCookie(THEME_COOKIE);
    const label = themeLabel(storedTheme || 'earth');
    setThemeSlug(storedTheme || 'earth');
    setTheme(label);
    applyTheme(getCountryTheme(storedTheme || 'earth'), label.name);
    setLocaleLocked(readCookie(LOCALE_LOCK_COOKIE) === '1');
    const storedUnit = readCookie(UNIT_COOKIE);
    if (storedUnit === 'fahrenheit' || storedUnit === 'kelvin') setUnitState(storedUnit);
    const storedWindUnit = readCookie(WIND_UNIT_COOKIE);
    if (storedWindUnit === 'mph' || storedWindUnit === 'ms') setWindUnitState(storedWindUnit);

    try {
      const storedPlace = window.localStorage.getItem(PLACE_KEY);
      if (storedPlace) {
        const parsed = JSON.parse(storedPlace) as Place;
        if (Number.isFinite(parsed.latitude) && Number.isFinite(parsed.longitude)) {
          setActivePlaceState(parsed);
          const placeTheme = countryForPlace(parsed)?.slug ?? parsed.countryCode ?? slugifyCountry(parsed.country ?? '');
          const restoredLabel = labelForPlace(parsed);
          setThemeSlug(placeTheme);
          setTheme(restoredLabel);
          applyTheme(getCountryTheme(placeTheme), restoredLabel.name);
        }
      }
      const storedFavorites = window.localStorage.getItem(FAVORITES_KEY);
      if (storedFavorites) setFavorites(JSON.parse(storedFavorites) as Place[]);
    } catch { /* ignore corrupt local storage */ }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const setLocale = useCallback((next: Locale, options?: { auto?: boolean; force?: boolean }) => {
    const automatic = options?.auto === true;
    // A manual choice stays until the visitor picks another country. Selecting a
    // country forces its own language back on, so the default is always native.
    if (automatic && localeLocked && options?.force !== true) return;
    if (next !== locale) {
      writeCookie(LOCALE_COOKIE, next);
      setLocaleState(next);
      document.documentElement.lang = next;
      document.documentElement.dir = isRtl(next) ? 'rtl' : 'ltr';
      router.refresh();
    }
    if (options?.force === true) {
      clearCookie(LOCALE_LOCK_COOKIE);
      setLocaleLocked(false);
    } else if (!automatic && !localeLocked) {
      writeCookie(LOCALE_LOCK_COOKIE, '1');
      setLocaleLocked(true);
    }
  }, [router, locale, localeLocked]);

  const setUnit = useCallback((next: Unit) => {
    writeCookie(UNIT_COOKIE, next);
    setUnitState(next);
  }, []);

  const setWindUnit = useCallback((next: WindUnit) => {
    writeCookie(WIND_UNIT_COOKIE, next);
    setWindUnitState(next);
  }, []);

  const setCountryTheme = useCallback((slug: string, label?: { name: string; flag: string }) => {
    const clean = slug || 'earth';
    const nextLabel = label ?? themeLabel(clean);
    const sameTheme = clean === themeSlug && document.documentElement.style.getPropertyValue('--theme-accent');
    setThemeSlug(clean);
    setTheme(nextLabel);
    writeCookie(THEME_COOKIE, clean);
    if (!sameTheme) applyTheme(getCountryTheme(clean), nextLabel.name, true);
  }, [themeSlug]);

  const selectPlace = useCallback((value: Place | NormalizedPlace, options?: { navigate?: boolean; syncCountry?: boolean }) => {
    const place = 'isCountry' in value ? normalizedToPlace(value) : value;
    setActivePlaceState(place);
    try { window.localStorage.setItem(PLACE_KEY, JSON.stringify(place)); } catch { /* no storage */ }

    if (options?.syncCountry !== false) {
      const country = countryForPlace(place);
      const code = place.countryCode?.toUpperCase() ?? '';
      const themeKey = country?.slug ?? (code || slugifyCountry(place.country ?? ''));
      setCountryTheme(themeKey, labelForPlace(place));
      const nativeLocale = country?.locale ?? ISO2_LOCALE[code];
      if (nativeLocale) setLocale(nativeLocale, { auto: true, force: true });
    }

    // Dot-only countries have no weather directory, so keep the visitor on the
    // current page instead of routing to a location that cannot be resolved.
    const resolved = countryForPlace(place);
    const shouldNavigate = (options?.navigate ?? pathname !== '/') && Boolean(resolved);
    if (shouldNavigate) router.push(cityHrefForPlace(place));
  }, [pathname, router, setCountryTheme, setLocale]);

  const toggleFavorite = useCallback((place: Place) => {
    setFavorites((previous) => {
      const key = placeKey(place);
      const exists = previous.some((item) => placeKey(item) === key);
      const next = exists ? previous.filter((item) => placeKey(item) !== key) : [place, ...previous];
      try { window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next)); } catch { /* no storage */ }
      return next;
    });
  }, []);

  const isFavorite = useCallback((place: Place) => favorites.some((item) => placeKey(item) === placeKey(place)), [favorites]);

  const nativeLocale = useMemo<Locale>(() => {
    const country = getCountryBySlug(themeSlug)
      ?? (activePlace
        ? getCountryByIso2(activePlace.countryCode) ?? getCountryBySlug(activePlace.countrySlug ?? '')
        : undefined);
    if (country) return country.locale;
    const code = activePlace?.countryCode?.toUpperCase() ?? '';
    return ISO2_LOCALE[code] ?? 'en';
  }, [activePlace, themeSlug]);
  const nativeLanguageLabel = LOCALE_LABELS[nativeLocale];

  const resetGlobal = useCallback(() => {
    clearCookie(THEME_COOKIE);
    clearCookie(LOCALE_COOKIE);
    clearCookie(LOCALE_LOCK_COOKIE);
    try { window.localStorage.removeItem(PLACE_KEY); } catch { /* no storage */ }
    setThemeSlug('earth');
    setTheme(themeLabel('earth'));
    setLocaleLocked(false);
    setLocaleState('en');
    setActivePlaceState(null);
    document.documentElement.lang = 'en';
    document.documentElement.dir = 'ltr';
    applyTheme(NEUTRAL_THEME, 'Global EN', true);
    // Re-render from the server so cleared cookies take effect. Leaving a country route
    // also stops its automatic locale/theme sync from restoring the national identity.
    if (window.location.pathname === '/') router.refresh();
    else router.push('/');
  }, [router]);

  const value = useMemo<AppState>(() => ({
    locale, setLocale, nativeLocale, nativeLanguageLabel,
    unit, setUnit,
    windUnit, setWindUnit,
    themeSlug, setCountryTheme,
    themeName: theme.name, themeFlag: theme.flag,
    activePlace, selectPlace,
    favorites, toggleFavorite, isFavorite,
    resetGlobal,
  }), [
    locale, setLocale, nativeLocale, nativeLanguageLabel,
    unit, setUnit, windUnit, setWindUnit, themeSlug, setCountryTheme,
    theme, activePlace, selectPlace, favorites, toggleFavorite, isFavorite, resetGlobal,
  ]);

  return (
    <QueryClientProvider client={queryClient}>
      <AppContext.Provider value={value}>{children}</AppContext.Provider>
    </QueryClientProvider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProviders');
  return context;
}
