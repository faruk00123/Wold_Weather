'use client';

import { useEffect } from 'react';
import { useApp } from '@/components/providers/app-provider';
import type { Locale } from '@/types';

/** Applies the selected country's language and palette without changing the current URL. */
export function LocationThemeSync({ slug, locale }: { slug: string; locale: Locale }) {
  const { setCountryTheme, setLocale } = useApp();
  useEffect(() => {
    setCountryTheme(slug);
    setLocale(locale, { auto: true });
  }, [slug, locale, setCountryTheme, setLocale]);
  return null;
}
