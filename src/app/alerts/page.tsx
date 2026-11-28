import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ShieldAlert, Info } from 'lucide-react';
import { SectionHeading } from '@/components/layout/section-heading';
import { AlertsList } from '@/components/weather/alerts-list';
import { Badge } from '@/components/ui/badge';
import { getAlerts } from '@/services/alerts';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Global Weather Alerts & Hazard Signals',
  description: 'Official weather warnings where available, plus transparent hazard signals derived from live weather observations.',
  alternates: { canonical: '/alerts' },
};

export default async function AlertsPage() {
  const t = await getTranslations('alerts');
  const bundle = await getAlerts();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-9">
      <SectionHeading eyebrow="Safety intelligence" title={t('title')} description={t('subtitle')} />
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <Badge tone="danger" className="justify-center py-2"><ShieldAlert className="h-3.5 w-3.5" />{bundle.officialCount} {t('official')}</Badge>
        <Badge tone="accent" className="justify-center py-2">{bundle.derivedCount} {t('derived')}</Badge>
        <Badge tone="neutral" className="justify-center py-2">{t('active')}: {bundle.alerts.length}</Badge>
      </div>
      <AlertsList alerts={bundle.alerts} limit={100} showFilters />
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-line/12 bg-panel/30 p-4">
          <p className="flex items-center gap-2 text-xs font-bold text-ink"><Info className="h-4 w-4 text-accent" />{t('source')}</p>
          <p className="mt-2 text-[11px] leading-relaxed text-muted">{t('noaaNote')}</p>
        </div>
        <div className="rounded-2xl border border-line/12 bg-panel/30 p-4">
          <p className="flex items-center gap-2 text-xs font-bold text-ink"><Info className="h-4 w-4 text-accent2" />{t('derived')}</p>
          <p className="mt-2 text-[11px] leading-relaxed text-muted">{t('derivedNote')}</p>
          <p className="mt-2 text-[11px] leading-relaxed text-muted/80">{t('noOfficial')}</p>
        </div>
      </div>
    </div>
  );
}
