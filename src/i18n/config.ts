import type { Locale } from '@/types';

export const LOCALES = ['en', 'bn', 'ar', 'hi', 'ja', 'fr', 'de', 'es', 'pt', 'zh'] as const;

export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_LABELS: Record<Locale, string> = {
  en: 'English',
  bn: 'বাংলা',
  ar: 'العربية',
  hi: 'हिन्दी',
  ja: '日本語',
  fr: 'Français',
  de: 'Deutsch',
  es: 'Español',
  pt: 'Português',
  zh: '中文',
};

export const RTL_LOCALES: readonly Locale[] = ['ar'];

export function isRtl(locale: string): boolean {
  return RTL_LOCALES.includes(locale as Locale);
}

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value);
}

export const LOCALE_COOKIE = 'wv_locale';
export const LOCALE_LOCK_COOKIE = 'wv_locale_lock';
export const THEME_COOKIE = 'wv_theme';
