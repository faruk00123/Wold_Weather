'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { ArrowUpRight, Clock3 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { WeatherIcon } from '@/components/weather/weather-icon';
import { useApp } from '@/components/providers/app-provider';
import { observationToPlace } from '@/lib/place';
import { cn, formatLocalTime, formatTemp, round, slugify } from '@/lib/utils';
import { weatherLabel } from '@/lib/weather-codes';
import type { GlobalDataset, RankingKey } from '@/types';
import { getRanking } from '@/services/global';

const KEYS: RankingKey[] = ['hottest', 'coldest', 'wettest', 'windiest', 'humid', 'driest', 'uv', 'snowiest'];

export function RankingBoard({ dataset, limit = 8 }: { dataset: GlobalDataset; limit?: number }) {
  const t = useTranslations('rankings');
  const tc = useTranslations('conditions');
  const { unit, locale, selectPlace } = useApp();
  const pathname = usePathname();
  const [key, setKey] = useState<RankingKey>('hottest');
  const items = getRanking(dataset, key, limit);

  const formatValue = (value: number, rankKey: RankingKey, itemUnit: string) => {
    if (rankKey === 'hottest' || rankKey === 'coldest') return formatTemp(value, unit);
    if (rankKey === 'humid' || rankKey === 'driest') return `${round(value, 0)}%`;
    if (rankKey === 'uv') return `UVI ${round(value, 1)}`;
    if (rankKey === 'windiest') return `${round(value, 0)} km/h`;
    return `${round(value, 1)} ${itemUnit}`;
  };

  return (
    <div className="glass rounded-2xl p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-ink">{t('title')}</h2>
          <p className="mt-1 text-xs text-muted">{t('subtitle')}</p>
        </div>
        <Badge tone="accent">{dataset.count} {t('location')}s</Badge>
      </div>

      <Tabs value={key} onValueChange={(value) => setKey(value as RankingKey)}>
        <TabsList className="mb-4">
          {KEYS.map((item) => <TabsTrigger key={item} value={item}>{t(item)}</TabsTrigger>)}
        </TabsList>

        {KEYS.map((rankKey) => {
          const rows = rankKey === key ? items : getRanking(dataset, rankKey, limit);
          return (
            <TabsContent key={rankKey} value={rankKey} className="mt-0">
              <div className="grid gap-1.5 sm:grid-cols-2">
                {rows.map((item) => {
                  const condition = tc(String(item.observation.weatherCode), {
                    fallback: weatherLabel(item.observation.weatherCode),
                  });
                  return (
                    <Link
                      key={`${rankKey}-${item.observation.id}`}
                      href={`/weather/${item.observation.countrySlug}/${slugify(item.observation.name)}`}
                      onClick={(event) => {
                        if (pathname === '/') event.preventDefault();
                        selectPlace(observationToPlace(item.observation), { navigate: false });
                      }}
                      className={cn(
                        'group flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors',
                        item.rank <= 3 ? 'border-accent/25 bg-accent/[0.06]' : 'border-line/10 bg-panel/25 hover:bg-panel/50',
                      )}
                    >
                      <span className={cn(
                        'grid h-7 w-7 shrink-0 place-items-center rounded-lg font-mono text-xs font-bold',
                        item.rank === 1 ? 'bg-accent text-bg' : 'bg-panel/70 text-muted',
                      )}>{item.rank}</span>
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-panel/60">
                        <WeatherIcon code={item.observation.weatherCode} isDay={item.observation.isDay} size={17} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-bold text-ink">{item.observation.flag} {item.observation.name}</span>
                        <span className="block truncate text-[10px] text-muted">{item.observation.country} · {condition}</span>
                      </span>
                      <span className="shrink-0 text-end">
                        <span className="block font-[family-name:var(--font-display)] text-sm font-bold text-accent">{formatValue(item.value, rankKey, item.unit)}</span>
                        <span className="inline-flex items-center gap-1 text-[9px] text-muted"><Clock3 className="h-2.5 w-2.5" />{formatLocalTime(item.observation.localTime, item.observation.timezone, locale)}</span>
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100" />
                    </Link>
                  );
                })}
                {rows.length === 0 && <p className="col-span-full py-6 text-center text-xs text-muted">{t('disclaimer')}</p>}
              </div>
            </TabsContent>
          );
        })}
      </Tabs>

      <p className="mt-4 border-t border-line/10 pt-3 text-[10px] leading-relaxed text-muted/80">{t('disclaimer')}</p>
    </div>
  );
}
