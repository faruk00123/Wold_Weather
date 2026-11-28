import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CityView } from '@/components/weather/city-view';
import { LocationThemeSync } from '@/components/weather/location-theme-sync';
import { getGlobalDataset } from '@/services/global';
import { getAlerts } from '@/services/alerts';
import { getWeatherBundle, getHistoricalComparison, getLongRangeOutlook, getAirQuality } from '@/services/weather';
import { resolveCity, resolveCountry, nearbyCities } from '@/services/locations';
import { formatTemp } from '@/lib/utils';

export const revalidate = 600;
export const dynamicParams = true;

interface PageProps {
  params: Promise<{ country: string; city: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { country: countrySlug, city: citySlug } = await params;
  const country = await resolveCountry(countrySlug);
  if (!country) notFound();
  const place = await resolveCity(country, citySlug);
  if (!place) notFound();

  const weather = await getWeatherBundle(place).catch(() => null);
  const title = `Weather in ${place.name}, ${country.name} — Live Forecast`;
  const description = weather
    ? `Current weather in ${place.name}: ${formatTemp(weather.current.temperature, 'celsius')}, ${weather.timezone}. Hourly, 10-day and 30-day outlooks, air quality and alerts.`
    : `Current weather, forecast, alerts and maps for ${place.name}, ${country.name}.`;

  return {
    title,
    description,
    alternates: { canonical: `/weather/${country.slug}/${citySlug}` },
    openGraph: {
      title,
      description,
      url: `/weather/${country.slug}/${citySlug}`,
      type: 'article',
    },
    other: {
      'place:location:latitude': String(place.latitude),
      'place:location:longitude': String(place.longitude),
    },
  };
}

export default async function CityPage({ params }: PageProps) {
  const { country: countrySlug, city: citySlug } = await params;
  const country = await resolveCountry(countrySlug);
  if (!country) notFound();
  const place = await resolveCity(country, citySlug);
  if (!place) notFound();

  const [weatherResult, historyResult, outlookResult, airResult, dataset, alertBundle] = await Promise.allSettled([
    getWeatherBundle(place),
    getHistoricalComparison(place),
    getLongRangeOutlook(place),
    getAirQuality(place),
    getGlobalDataset(),
    getAlerts(),
  ]);

  if (weatherResult.status === 'rejected') notFound();
  const bundle = weatherResult.value;
  const nearby = nearbyCities(country, place);
  const countryObservations = dataset.status === 'fulfilled'
    ? dataset.value.observations.filter((item) => item.countryCode === (place.countryCode || country.iso2) || item.countrySlug === country.slug)
    : [];
  const alerts = alertBundle.status === 'fulfilled' ? alertBundle.value.alerts : [];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Place',
    name: `${place.name}, ${country.name}`,
    address: { '@type': 'PostalAddress', addressLocality: place.name, addressCountry: place.countryCode || country.iso2 },
    geo: { '@type': 'GeoCoordinates', latitude: place.latitude, longitude: place.longitude },
  };

  return (
    <>
      <LocationThemeSync slug={country.slug} locale={country.locale} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <CityView
        place={place}
        country={country}
        initialWeather={bundle}
        history={historyResult.status === 'fulfilled' ? historyResult.value : []}
        outlook={outlookResult.status === 'fulfilled' ? outlookResult.value : null}
        air={airResult.status === 'fulfilled' ? airResult.value : null}
        nearby={nearby}
        countryObservations={countryObservations}
        alerts={alerts}
      />
    </>
  );
}
