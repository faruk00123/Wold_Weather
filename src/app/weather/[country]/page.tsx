import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { CountryView } from '@/components/weather/country-view';
import { LocationThemeSync } from '@/components/weather/location-theme-sync';
import { getGlobalDataset } from '@/services/global';
import { getAlerts } from '@/services/alerts';
import { getWeatherBundle } from '@/services/weather';
import { placeFromParams } from '@/services/geocoding';
import { resolveCountry } from '@/services/locations';

export const revalidate = 600;
export const dynamicParams = true;

interface PageProps {
  params: Promise<{ country: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { country: slug } = await params;
  const country = await resolveCountry(slug);
  if (!country) notFound();
  const title = `Weather in ${country.name} — Live Forecast & Conditions`;
  const description = `Live weather, hourly and 10-day forecasts, alerts and maps for ${country.name}. Interface language and theme adapt to ${country.nativeName}.`;
  return {
    title,
    description,
    alternates: { canonical: `/weather/${country.slug}` },
    openGraph: { title, description, url: `/weather/${country.slug}`, type: 'article' },
    twitter: { card: 'summary_large_image', title, description },
    other: { 'country-code': country.iso2, 'place:location:latitude': String(country.center.latitude), 'place:location:longitude': String(country.center.longitude) },
    robots: { index: true, follow: true },
  };
}

export default async function CountryPage({ params }: PageProps) {
  const { country: slug } = await params;
  const country = await resolveCountry(slug);
  if (!country) notFound();

  const [dataset, alertBundle] = await Promise.all([getGlobalDataset(), getAlerts()]);
  const observations = dataset.observations.filter((item) => item.countryCode === country.iso2 || item.countrySlug === country.slug);
  const capital = observations[0] ?? country.cities[0];
  const bundle = capital
    ? await getWeatherBundle(placeFromParams({
      latitude: capital.latitude,
      longitude: capital.longitude,
      name: capital.name,
      country: country.name,
      countryCode: country.iso2,
      countrySlug: country.slug,
    })).catch(() => null)
    : null;

  const t = await getTranslations();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Place',
    name: country.name,
    alternateName: country.nativeName,
    description: country.summary ?? t('country.about'),
    geo: { '@type': 'GeoCoordinates', latitude: country.center.latitude, longitude: country.center.longitude },
    identifier: country.iso2,
    image: country.iso2 ? `https://flagcdn.com/w640/${country.iso2.toLowerCase()}.png` : undefined,
  };

  return (
    <>
      <LocationThemeSync slug={country.slug} locale={country.locale} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <CountryView
        country={country}
        observations={observations}
        countryDataset={observations.length ? observations : dataset.observations.filter((item) =>
          Math.abs(item.latitude - country.center.latitude) < 22 && Math.abs(item.longitude - country.center.longitude) < 22)}
        bundle={bundle}
        alerts={alertBundle.alerts.filter((alert) =>
          alert.countryCode === country.iso2 || alert.country === country.name || alert.countrySlug === country.slug)}
      />
    </>
  );
}
