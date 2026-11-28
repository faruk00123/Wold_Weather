'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import {
  Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { useApp } from '@/components/providers/app-provider';
import { convertTemp, round, tempUnit } from '@/lib/utils';
import type { GlobalObservation } from '@/types';

const BUCKETS = [
  { label: '< -20', min: -Infinity, max: -20 },
  { label: '-20..-10', min: -20, max: -10 },
  { label: '-10..0', min: -10, max: 0 },
  { label: '0..10', min: 0, max: 10 },
  { label: '10..20', min: 10, max: 20 },
  { label: '20..30', min: 20, max: 30 },
  { label: '30..40', min: 30, max: 40 },
  { label: '40+', min: 40, max: Infinity },
];

export function TemperatureDistribution({ observations }: { observations: GlobalObservation[] }) {
  const t = useTranslations('home');
  const { unit } = useApp();
  const data = useMemo(() => BUCKETS.map((bucket) => ({
    range: bucket.label,
    count: observations.filter((item) => item.temperature >= bucket.min && item.temperature < bucket.max).length,
  })), [observations]);

  return (
    <div className="glass h-full rounded-2xl p-5">
      <div className="mb-1 flex items-baseline justify-between">
        <h3 className="text-sm font-bold text-ink">{t('charts')}</h3>
        <span className="text-[10px] font-semibold uppercase tracking-widest text-accent">{tempUnit(unit)}</span>
      </div>
      <p className="mb-4 text-[11px] text-muted">{t('chartsDesc')}</p>
      <div className="h-[230px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 4, left: -26, bottom: 0 }}>
            <CartesianGrid stroke="rgb(var(--theme-border) / 0.16)" strokeDasharray="3 6" vertical={false} />
            <XAxis dataKey="range" tick={{ fontSize: 9, fill: 'rgb(var(--muted))' }} axisLine={false} tickLine={false} interval={0} angle={-20} textAnchor="end" height={46} />
            <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: 'rgb(var(--muted))' }} axisLine={false} tickLine={false} />
            <Tooltip cursor={{ fill: 'rgb(var(--theme-border) / 0.08)' }} contentStyle={{ background: 'rgb(var(--theme-surface))', border: '1px solid rgb(var(--theme-border) / 0.22)', borderRadius: 12, fontSize: 11, color: 'rgb(var(--ink))' }} />
            <Bar dataKey="count" name="Cities" radius={[6, 6, 0, 0]}>
              {data.map((entry) => (
                <Cell key={entry.range} fill={entry.range.startsWith('30') || entry.range === '40+' ? 'rgb(var(--theme-chart))' : entry.range.startsWith('-') || entry.range === '< -20' ? 'rgb(var(--theme-secondary))' : 'rgb(var(--theme-surface))'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function TemperatureSpreadChart({ observations }: { observations: GlobalObservation[] }) {
  const t = useTranslations('home');
  const { unit } = useApp();
  const data = useMemo(() => {
    const sorted = [...observations].sort((a, b) => b.temperature - a.temperature);
    return [...sorted.slice(0, 7), ...sorted.slice(-7)].map((item) => ({
      name: item.name.length > 10 ? `${item.name.slice(0, 9)}…` : item.name,
      temperature: round(convertTemp(item.temperature, unit), 1),
    }));
  }, [observations, unit]);

  return (
    <div className="glass h-full rounded-2xl p-5">
      <div className="mb-1 flex items-baseline justify-between">
        <h3 className="text-sm font-bold text-ink">Hot / cold spread</h3>
        <span className="text-[10px] font-semibold uppercase tracking-widest text-accent2">{tempUnit(unit)}</span>
      </div>
      <p className="mb-4 text-[11px] text-muted">{t('chartsDesc')}</p>
      <div className="h-[230px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 12, left: 18, bottom: 0 }}>
            <CartesianGrid stroke="rgb(var(--theme-border) / 0.16)" strokeDasharray="3 6" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 10, fill: 'rgb(var(--muted))' }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="name" width={82} tick={{ fontSize: 9, fill: 'rgb(var(--muted))' }} axisLine={false} tickLine={false} />
            <Tooltip cursor={{ fill: 'rgb(var(--theme-border) / 0.08)' }} contentStyle={{ background: 'rgb(var(--theme-surface))', border: '1px solid rgb(var(--theme-border) / 0.22)', borderRadius: 12, fontSize: 11, color: 'rgb(var(--ink))' }} />
            <Bar dataKey="temperature" name="Temperature" radius={[0, 6, 6, 0]} fill="rgb(var(--theme-chart))" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
