'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { CloudRain, Cloudy, Droplets, ThermometerSun, Wind } from 'lucide-react';
import { getRanking } from '@/services/global';
import { useApp } from '@/components/providers/app-provider';
import { formatTemp } from '@/lib/utils';
import type { GlobalDataset } from '@/types';

export function InsightsPanel({ dataset }: { dataset: GlobalDataset }) {
  const t = useTranslations('insights');
  const nav = useTranslations('nav');
  const { unit } = useApp();
  const data = useMemo(() => {
    const hottest = getRanking(dataset, 'hottest', 1)[0];
    const coldest = getRanking(dataset, 'coldest', 1)[0];
    const wind = getRanking(dataset, 'windiest', 1)[0];
    const humid = getRanking(dataset, 'humid', 1)[0];
    const rainy = dataset.observations.filter((item) => item.precipitation > 0).length;
    const cloudy = dataset.observations.filter((item) => item.cloudCover >= 70).length;
    return { hottest, coldest, wind, humid, rainy, cloudy };
  }, [dataset]);

  if (!dataset.observations.length) return null;

  const cards = [
    {
      icon: ThermometerSun,
      tone: 'from-orange-400/20 to-transparent',
      text: data.hottest && data.coldest
        ? t('contrast', {
          total: dataset.count,
          spread: formatTemp(data.hottest.value - data.coldest.value, unit),
          coldCity: data.coldest.observation.name,
          coldTemp: formatTemp(data.coldest.value, unit),
          hotCity: data.hottest.observation.name,
          hotTemp: formatTemp(data.hottest.value, unit),
        })
        : '',
    },
    {
      icon: CloudRain,
      tone: 'from-sky-400/20 to-transparent',
      text: t('rain', { count: data.rainy, total: dataset.count }),
    },
    {
      icon: Wind,
      tone: 'from-violet-400/20 to-transparent',
      text: data.wind ? t('wind', { city: data.wind.observation.name, speed: `${Math.round(data.wind.value)} km/h` }) : '',
    },
    {
      icon: Cloudy,
      tone: 'from-slate-300/15 to-transparent',
      text: t('cloudy', { count: data.cloudy }),
    },
    {
      icon: Droplets,
      tone: 'from-teal-400/20 to-transparent',
      text: data.humid ? t('humidity', { city: data.humid.observation.name, value: `${Math.round(data.humid.value)}%` }) : '',
    },
  ].filter((card) => card.text);

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map(({ icon: Icon, tone, text }) => (
        <div key={text} className={`glass relative overflow-hidden rounded-2xl bg-gradient-to-br ${tone} p-4`}>
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-accent/20 bg-accent/10 text-accent">
              <Icon className="h-4 w-4" />
            </span>
            <p className="text-xs leading-relaxed text-ink/90">{text}</p>
          </div>
        </div>
      ))}
      <Link href="/rankings" className="glass group flex items-center justify-between rounded-2xl border-accent/25 bg-accent/5 p-4 text-xs font-semibold text-accent transition-colors hover:bg-accent/10">
        <span>{nav('rankings')}</span>
        <span className="transition-transform group-hover:translate-x-1">→</span>
      </Link>
    </div>
  );
}
