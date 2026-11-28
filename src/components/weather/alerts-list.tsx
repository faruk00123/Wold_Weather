'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { ExternalLink, MapPin, TriangleAlert } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn, formatRelativeTime } from '@/lib/utils';
import { useApp } from '@/components/providers/app-provider';
import type { WeatherAlert } from '@/types';

export function AlertsList({ alerts, limit = 8, showFilters = false }: {
  alerts: WeatherAlert[];
  limit?: number;
  showFilters?: boolean;
}) {
  const t = useTranslations('alerts');
  const { locale } = useApp();
  const [filter, setFilter] = useState<'all' | 'official' | 'derived'>('all');
  const filtered = alerts
    .filter((alert) => filter === 'all' || alert.kind === filter)
    .slice(0, limit);

  return (
    <div>
      {showFilters && (
        <div className="mb-4 flex flex-wrap gap-2">
          {(['all', 'official', 'derived'] as const).map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={cn(
                'rounded-lg border px-3 py-1.5 text-[11px] font-semibold capitalize transition-colors',
                filter === item ? 'border-accent/50 bg-accent/15 text-accent' : 'border-line/15 text-muted hover:text-ink',
              )}
            >
              {item === 'all' ? t('active') : item === 'official' ? t('official') : t('derived')}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-line/12 bg-panel/30 p-8 text-center text-sm text-muted">
          <TriangleAlert className="mx-auto mb-3 h-6 w-6 text-accent/60" />
          {t('none')}
        </div>
      )}

      <ul className="space-y-2.5">
        {filtered.map((alert) => (
          <li
            key={alert.id}
            className={cn(
              'rounded-xl border p-4 transition-colors',
              alert.severity === 'Extreme' || alert.severity === 'Severe'
                ? 'border-red-400/25 bg-red-400/[0.06]'
                : 'border-line/12 bg-panel/30 hover:border-accent/25',
            )}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-bold text-ink">{alert.event}</p>
                <p className="mt-0.5 line-clamp-2 text-xs text-muted">{alert.title}</p>
              </div>
              <Badge tone={alert.severity === 'Extreme' || alert.severity === 'Severe' ? 'danger' : alert.official ? 'accent' : 'neutral'}>
                {alert.severity}
              </Badge>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-muted">
              <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{alert.area}</span>
              <span>{alert.kind === 'official' ? t('official') : t('derived')}</span>
              {alert.starts && <span>{t('issued')} {formatRelativeTime(alert.starts, locale)}</span>}
              <span>{alert.source}</span>
            </div>
            {alert.description && <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-muted/80">{alert.description}</p>}
            <Button asChild variant="ghost" size="sm" className="mt-2 h-7 px-2 text-[10px]">
              <a href={alert.sourceUrl} target="_blank" rel="noopener noreferrer">
                {t('source')} <ExternalLink className="h-3 w-3" />
              </a>
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
