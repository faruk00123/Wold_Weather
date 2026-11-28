import { getRequestConfig } from 'next-intl/server';
import { cookies } from 'next/headers';
import { hasLocale } from 'next-intl';
import { LOCALES, DEFAULT_LOCALE, LOCALE_COOKIE } from './config';

export default getRequestConfig(async () => {
  const store = await cookies();
  const requested = store.get(LOCALE_COOKIE)?.value;
  const locale = hasLocale(LOCALES, requested) ? requested : DEFAULT_LOCALE;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
