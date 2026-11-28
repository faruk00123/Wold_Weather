import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { SectionHeading } from '@/components/layout/section-heading';
import { CountryGrid } from '@/components/weather/country-grid';
import { COUNTRIES } from '@/data/countries';
import { getGlobalDataset } from '@/services/global';

export const revalidate = 600;

export const metadata: Metadata = {
  title: 'Explore Countries',
  description: 'Discover weather by country. Each destination automatically adapts the interface language and colour theme.',
  alternates: { canonical: '/countries' },
};

export default async function CountriesPage() {
  const t = await getTranslations();
  const dataset = await getGlobalDataset();

  return (
    <div className="mx-auto max-w-[1500px] px-4 py-10 sm:px-6 lg:px-9">
      <SectionHeading eyebrow="Planet directory" title={t('nav.countries')} description={t('home.countriesDesc')} />
      <p className="mb-6 text-xs text-muted">{COUNTRIES.length} {t('country.about')}</p>
      <CountryGrid observations={dataset.observations} limit={COUNTRIES.length} searchable />
    </div>
  );
}
