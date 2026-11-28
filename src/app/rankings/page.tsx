import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { SectionHeading } from '@/components/layout/section-heading';
import { RankingBoard } from '@/components/weather/ranking-board';
import { ObservationTable } from '@/components/weather/observation-table';
import { getGlobalDataset } from '@/services/global';

export const revalidate = 600;

export const metadata: Metadata = {
  title: 'Global Weather Rankings',
  description: 'Live comparisons of temperature, rainfall, wind, humidity, UV and snow across a representative global city network.',
  alternates: { canonical: '/rankings' },
};

export default async function RankingsPage() {
  const t = await getTranslations();
  const dataset = await getGlobalDataset();

  return (
    <div className="mx-auto max-w-[1500px] px-4 py-10 sm:px-6 lg:px-9">
      <SectionHeading eyebrow="Live leaderboards" title={t('rankings.title')} description={t('rankings.subtitle')} />
      <RankingBoard dataset={dataset} limit={15} />
      <div className="mt-8">
        <SectionHeading title={t('home.overview')} description={t('home.coverageNote')} />
        <ObservationTable observations={dataset.observations} />
      </div>
    </div>
  );
}
