'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { ArrowUpRight, Clock3, Layers3 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/components/providers/app-provider';
import { cn, formatRelativeTime } from '@/lib/utils';
import type { Earthquake } from '@/types';

function magnitudeTone(magnitude: number) {
  if (magnitude >= 6) return 'border-red-400/40 bg-red-400/15 text-red-200';
  if (magnitude >= 5) return 'border-orange-400/40 bg-orange-400/15 text-orange-200';
  if (magnitude >= 4) return 'border-amber-400/40 bg-amber-400/15 text-amber-200';
  return 'border-line/20 bg-panel/40 text-muted';
}

export function EarthquakeList({ earthquakes, limit = 12 }: { earthquakes: Earthquake[]; limit?: number }) {
  const t = useTranslations('quakes');
  const { locale } = useApp();

  return (
    <ul className="space-y-2">
      {earthquakes.slice(0, limit).map((quake) => (
        <li key={quake.id} className="glass flex items-center gap-3 rounded-xl p-3 transition-colors hover:border-accent/30">
          <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-xl border font-mono text-sm font-bold', magnitudeTone(quake.magnitude))}>
            {quake.magnitude.toFixed(1)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-ink">{quake.place}</p>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] text-muted">
              <span className="inline-flex items-center gap-1"><Clock3 className="h-3 w-3" />{formatRelativeTime(quake.time, locale)}</span>
              <span className="inline-flex items-center gap-1"><Layers3 className="h-3 w-3" />{t('depth')} {Math.round(quake.depth)} km</span>
              {quake.tsunami && <Badge tone="danger">Tsunami</Badge>}
            </p>
          </div>
          <Link
            href={quake.url}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 rounded-lg p-2 text-muted transition-colors hover:bg-accent/10 hover:text-accent"
            aria-label={`${t('location')}: ${quake.place}`}
          >
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </li>
      ))}
      {earthquakes.length === 0 && <li className="rounded-xl border border-line/12 bg-panel/30 p-8 text-center text-sm text-muted">{t('noResults')}</li>}
    </ul>
  );
}
