import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Activity, Info } from 'lucide-react';
import { SectionHeading } from '@/components/layout/section-heading';
import { EarthquakeList } from '@/components/weather/earthquake-list';
import { EarthquakeMapLazy } from '@/components/map/earthquake-map-lazy';
import { Badge } from '@/components/ui/badge';
import { getEarthquakes } from '@/services/earthquakes';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Recent Earthquakes — USGS Monitor',
  description: 'Recently recorded earthquakes from the USGS feed with magnitude, depth, location and an interactive map.',
  alternates: { canonical: '/earthquakes' },
};

export default async function EarthquakesPage() {
  const t = await getTranslations('quakes');
  const feed = await getEarthquakes();
  const significant = feed.earthquakes.filter((quake) => quake.magnitude >= 4.5).length;
  const strongest = feed.earthquakes.reduce((max, quake) => Math.max(max, quake.magnitude), 0);

  return (
    <div className="mx-auto max-w-[1500px] px-4 py-10 sm:px-6 lg:px-9">
      <SectionHeading eyebrow="USGS live feed" title={t('title')} description={t('subtitle')} />
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <Badge tone="accent" className="justify-center py-2"><Activity className="h-3.5 w-3.5" />{feed.count} {t('past24h')}</Badge>
        <Badge tone="neutral" className="justify-center py-2">M ≥ 4.5: {significant}</Badge>
        <Badge tone="danger" className="justify-center py-2">{t('magnitude')} max: {strongest.toFixed(1)}</Badge>
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_1.05fr]">
        <EarthquakeList earthquakes={feed.earthquakes} limit={30} />
        <div>
          <EarthquakeMapLazy earthquakes={feed.earthquakes.slice(0, 100)} />
          <p className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-muted">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />{t('disclaimer')}
          </p>
        </div>
      </div>
    </div>
  );
}
