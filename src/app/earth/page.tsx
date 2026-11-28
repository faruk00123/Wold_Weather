import type { Metadata } from 'next';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Compass, Globe2, MousePointer2, ZoomIn } from 'lucide-react';
import { GlobeView } from '@/components/globe/globe-view';
import { SectionHeading } from '@/components/layout/section-heading';
import { CountryGrid } from '@/components/weather/country-grid';
import { Badge } from '@/components/ui/badge';
import { getGlobalDataset } from '@/services/global';

export const revalidate = 600;

export const metadata: Metadata = {
  title: 'Interactive 3D Earth',
  description: 'Explore live global weather markers on a realistic interactive 3D Earth. Drag, zoom and select countries or cities.',
  alternates: { canonical: '/earth' },
};

export default async function EarthPage() {
  const t = await getTranslations();
  const dataset = await getGlobalDataset();

  return (
    <div className="mx-auto max-w-[1500px] px-4 py-10 sm:px-6 lg:px-9">
      <SectionHeading
        eyebrow="Interactive observatory"
        title={t('nav.earth')}
        description={t('hero.selectHint')}
      />
      <div className="mb-5 flex flex-wrap gap-2">
        <Badge tone="accent"><Globe2 className="h-3 w-3" /> NASA Blue Marble imagery</Badge>
        <Badge tone="neutral"><MousePointer2 className="h-3 w-3" /> {dataset.count} {t('hero.locations')}</Badge>
        <Badge tone="neutral"><ZoomIn className="h-3 w-3" /> Scroll / pinch to zoom</Badge>
      </div>
      <GlobeView observations={dataset.observations} />

      <div className="mt-10">
        <SectionHeading title={t('home.countries')} description={t('home.countriesDesc')} linkLabel={t('common.viewAll')} href="/countries" />
        <CountryGrid observations={dataset.observations} limit={8} />
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-accent/20 bg-accent/5 p-6">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold text-ink"><Compass className="h-4 w-4 text-accent" />{t('nav.searchPlaceholder')}</p>
          <p className="mt-1 text-xs text-muted">Press ⌘K / Ctrl+K anywhere to search all places.</p>
        </div>
        <Link href="/countries" className="text-xs font-bold text-accent hover:underline">{t('nav.countries')} →</Link>
      </div>
    </div>
  );
}
