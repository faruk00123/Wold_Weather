import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
import { AppProviders } from '@/components/providers/app-provider';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { isLocale, isRtl } from '@/i18n/config';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://weatherverse.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Weatherverse — Global Weather Intelligence', template: '%s | Weatherverse' },
  description:
    'Explore live weather around the world: global temperatures, storms, rainfall, wind, interactive 3D Earth, forecasts and alerts — powered by open meteorological data.',
  applicationName: 'Weatherverse',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icon.svg' },
  keywords: ['global weather', 'world weather', 'live weather map', 'weather forecast', '3d earth', 'weather alerts'],
  authors: [{ name: 'Weatherverse' }],
  creator: 'Weatherverse',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: 'Weatherverse',
    title: 'Weatherverse — Global Weather Intelligence',
    description: 'A living view of planetary weather: live conditions, forecasts, rankings, maps and alerts.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Weatherverse — Global Weather Intelligence',
    description: 'A living view of planetary weather: live conditions, forecasts, rankings, maps and alerts.',
  },
  robots: { index: true, follow: true, 'googleBot': { index: true, follow: true } },
  category: 'weather',
};

export const viewport: Viewport = {
  themeColor: '#060913',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [rawLocale, messages] = await Promise.all([getLocale(), getMessages()]);
  const locale = isLocale(rawLocale) ? rawLocale : 'en';

  return (
    <html lang={locale} dir={isRtl(locale) ? 'rtl' : 'ltr'} suppressHydrationWarning>
      <body className="font-sans antialiased">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <AppProviders initialLocale={locale}>
            <div className="relative flex min-h-screen flex-col overflow-x-clip">
              <div className="aurora-grid pointer-events-none fixed inset-0 z-0" aria-hidden="true" />
              <SiteHeader />
              <main id="main" className="relative z-10 flex-1">{children}</main>
              <SiteFooter />
            </div>
          </AppProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
