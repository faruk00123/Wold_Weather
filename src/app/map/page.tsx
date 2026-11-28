import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { SectionHeading } from '@/components/layout/section-heading';
import { WeatherMapLazy } from '@/components/map/weather-map-lazy';
import { Badge } from '@/components/ui/badge';
import { getGlobalDataset } from '@/services/global';
import { getAlerts } from '@/services/alerts';
import { getRadar } from '@/services/radar';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Global Interactive Weather Map',
  description: 'Switch temperature, precipitation, wind, cloud, humidity, pressure, snow and alert layers on an interactive world map.',
  alternates: { canonical: '/map' },
};

export default async function MapPage() {
  const t = await getTranslations('map');
  const [dataset, alerts, radar] = await Promise.all([getGlobalDataset(), getAlerts(), getRadar()]);

  return (
    <div className="mx-auto max-w-[1500px] px-4 py-10 sm:px-6 lg:px-9">
      <SectionHeading
        eyebrow="Atmospheric layers"
        title={t('title')}
        description={t('subtitle')}
      />
      <div className="mb-4 flex flex-wrap gap-2">
        <Badge tone="accent">{dataset.count} {t('modelNote')}</Badge>
        <Badge tone="neutral">{alerts.alerts.length} {t('alerts')}</Badge>
        {radar.frames.length > 0 && <Badge tone="danger">{t('radar')} · RainViewer</Badge>}
      </div>
      <WeatherMapLazy observations={dataset.observations} alerts={alerts.alerts} radar={radar} />
      <p className="mt-4 max-w-3xl text-[11px] leading-relaxed text-muted">{t('radarNote')}</p>
      <p className="mt-2 text-[11px] leading-relaxed text-muted/80">{t('zoomHint')}</p>
    </div>
  );
}
