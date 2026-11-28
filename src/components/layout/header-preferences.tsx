'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Check, ChevronDown, Globe2, RotateCcw, SlidersHorizontal, X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { LOCALE_LABELS, LOCALES } from '@/i18n/config';
import { useApp } from '@/components/providers/app-provider';
import type { Locale, Unit, WindUnit } from '@/types';

/** Global EN stays available while the second option returns to the country's own language. */
export function GlobalLanguageControl({ variant }: { variant: 'header' | 'menu' }) {
  const t = useTranslations('nav');
  const { locale, setLocale, nativeLocale, nativeLanguageLabel, themeFlag } = useApp();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  const choose = (next: Locale) => {
    setLocale(next);
    setOpen(false);
  };

  const englishButton = (
    <button
      type="button"
      onClick={() => choose('en')}
      aria-pressed={locale === 'en'}
      title={`${t('language')}: ${LOCALE_LABELS.en}`}
      className={cn(
        'flex h-8 shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-[11px] font-bold transition-all',
        locale === 'en'
          ? 'bg-accent/20 text-accent shadow-[inset_0_0_0_1px_rgb(var(--accent)/0.35)]'
          : 'text-muted hover:bg-panel/70 hover:text-ink',
      )}
    >
      <Globe2 className="h-3.5 w-3.5" />
      <span>EN</span>
    </button>
  );

  const nativeButton = nativeLocale === 'en' ? null : (
    <button
      type="button"
      onClick={() => choose(nativeLocale)}
      aria-pressed={locale === nativeLocale}
      title={`${t('language')}: ${nativeLanguageLabel}`}
      className={cn(
        'flex h-8 shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-[11px] font-bold transition-all',
        locale === nativeLocale
          ? 'bg-accent2/20 text-accent2 shadow-[inset_0_0_0_1px_rgb(var(--accent2)/0.35)]'
          : 'text-muted hover:bg-panel/70 hover:text-ink',
      )}
    >
      <span aria-hidden="true" className="text-sm leading-none">{themeFlag}</span>
      <span>{nativeLocale.toUpperCase()}</span>
    </button>
  );

  if (variant === 'menu') {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">{t('language')}</span>
        <div className="flex items-center gap-1 rounded-xl border border-line/15 bg-panel/50 p-1">
          {englishButton}
          {nativeButton}
        </div>
        <select
          value={locale}
          onChange={(event) => choose(event.target.value as Locale)}
          className="rounded-xl border border-line/20 bg-panel/70 px-2 py-2 text-xs text-ink outline-none focus:border-accent/50"
          aria-label={t('language')}
        >
          {LOCALES.map((item) => <option key={item} value={item}>{LOCALE_LABELS[item]}</option>)}
        </select>
      </div>
    );
  }

  return (
    <div ref={rootRef} className="relative flex items-center gap-0.5 rounded-2xl border border-line/18 bg-panel/55 p-1 shadow-[0_10px_30px_-22px_rgb(0_0_0/0.95)]">
      <span className="hidden max-w-[72px] truncate ps-2 text-[9px] font-bold uppercase tracking-[0.14em] text-muted 2xl:block">
        {t('language')}
      </span>
      {englishButton}
      {nativeButton && <span className="mx-0.5 h-4 w-px shrink-0 bg-line/25" aria-hidden="true" />}
      {nativeButton}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={t('language')}
        aria-expanded={open}
        className="grid h-8 w-7 shrink-0 place-items-center rounded-xl text-muted transition-colors hover:bg-panel/70 hover:text-accent"
      >
        <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="glass-strong absolute end-0 top-11 z-[60] w-44 rounded-2xl p-1.5 shadow-2xl">
          {LOCALES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => choose(item)}
              className={cn(
                'flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-xs transition-colors hover:bg-accent/10',
                item === locale ? 'text-accent' : 'text-muted hover:text-ink',
              )}
            >
              <span className="truncate">{LOCALE_LABELS[item]}</span>
              <span className="flex items-center gap-1.5 font-mono text-[9px] opacity-70">
                {item === locale && <Check className="h-3 w-3" />}
                {item.toUpperCase()}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function OptionButton({
  active, label, hint, onClick,
}: { active: boolean; label: string; hint: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      title={label}
      className={cn(
        'flex min-w-0 flex-col items-center gap-0.5 rounded-xl border px-2 py-2.5 text-center transition-all',
        active
          ? 'border-accent/40 bg-accent/12 text-accent shadow-[inset_0_0_0_1px_rgb(var(--accent)/0.12)]'
          : 'border-line/12 bg-panel/30 text-muted hover:border-accent/25 hover:text-ink',
      )}
    >
      <span className="text-xs font-bold leading-none">{hint}</span>
      <span className="w-full truncate text-[9px] font-semibold opacity-75">{label}</span>
    </button>
  );
}

/** One calm entry point for language, units and theme instead of a crowded header row. */
export function HeaderPreferences() {
  const t = useTranslations('nav');
  const tu = useTranslations('units');
  const tm = useTranslations('map');
  const tc = useTranslations('common');
  const {
    unit, setUnit, windUnit, setWindUnit,
    themeName, themeFlag, themeSlug, resetGlobal,
  } = useApp();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={t('preferences')}
        aria-expanded={open}
        className={cn(
          'inline-flex h-10 items-center gap-2 rounded-2xl border px-3 text-[11px] font-semibold transition-all',
          open
            ? 'border-accent/45 bg-accent/10 text-accent'
            : 'border-line/18 bg-panel/45 text-muted hover:border-accent/35 hover:bg-panel/70 hover:text-ink',
        )}
      >
        <SlidersHorizontal className="h-4 w-4 shrink-0 text-accent" />
        <span className="hidden lg:inline">{t('preferences')}</span>
        <ChevronDown className={cn('h-3.5 w-3.5 opacity-60 transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="glass-strong absolute end-0 top-12 z-[60] w-[min(23rem,calc(100vw-2rem))] rounded-3xl p-4 shadow-2xl sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="font-[family-name:var(--font-display)] text-sm font-bold text-ink">{t('preferences')}</p>
              <p className="mt-0.5 text-[10px] text-muted">{tc('tagline')}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={tc('close')}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-xl text-muted transition-colors hover:bg-accent/10 hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-4">
            <section className="rounded-2xl border border-line/12 bg-panel/25 p-3">
              <GlobalLanguageControl variant="menu" />
            </section>

            <section>
              <h3 className="mb-2 px-1 text-[10px] font-bold uppercase tracking-[0.16em] text-muted">{tm('temperature')}</h3>
              <div className="grid grid-cols-3 gap-2">
                {(['celsius', 'fahrenheit', 'kelvin'] as Unit[]).map((option) => (
                  <OptionButton
                    key={option}
                    active={unit === option}
                    label={tu(option)}
                    hint={option === 'celsius' ? '°C' : option === 'fahrenheit' ? '°F' : 'K'}
                    onClick={() => setUnit(option)}
                  />
                ))}
              </div>
            </section>

            <section>
              <h3 className="mb-2 px-1 text-[10px] font-bold uppercase tracking-[0.16em] text-muted">{tm('wind')}</h3>
              <div className="grid grid-cols-3 gap-2">
                {(['kmh', 'mph', 'ms'] as WindUnit[]).map((option) => (
                  <OptionButton
                    key={option}
                    active={windUnit === option}
                    label={option === 'kmh' ? 'km/h' : option === 'mph' ? 'mph' : 'm/s'}
                    hint={option === 'kmh' ? 'km/h' : option === 'mph' ? 'mph' : 'm/s'}
                    onClick={() => setWindUnit(option)}
                  />
                ))}
              </div>
            </section>
          </div>

          <div className="mt-4 border-t border-line/12 pt-4">
            <div className="flex items-center gap-2 px-1">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-accent/20 bg-accent/8 text-sm" aria-hidden="true">{themeFlag}</span>
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-muted">{t('theme')}</p>
                <p className="truncate text-xs font-bold text-ink">{themeName}</p>
              </div>
            </div>
            {themeSlug !== 'earth' && (
              <button
                type="button"
                onClick={resetGlobal}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-line/18 bg-panel/35 px-3 py-2.5 text-[11px] font-semibold text-muted transition-colors hover:border-accent2/45 hover:text-accent2"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="truncate">{t('resetGlobal')}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
