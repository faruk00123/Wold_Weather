'use client';

import { useTranslations } from 'next-intl';
import {
  Area, AreaChart, Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { useApp } from '@/components/providers/app-provider';
import { convertTemp, formatLocalDate, formatLocalTime, round, tempUnit } from '@/lib/utils';
import type { DailyPoint, HistoricalDay, HourlyPoint, OutlookDay } from '@/types';

const tooltipStyle = {
  background: 'rgb(var(--theme-surface))',
  border: '1px solid rgb(var(--theme-border) / 0.22)',
  borderRadius: 12,
  fontSize: 11,
  color: 'rgb(var(--ink))',
};

export function HourlyChart({ hours, timezone }: { hours: HourlyPoint[]; timezone: string }) {
  const t = useTranslations('weather');
  const { unit, locale } = useApp();
  const data = hours.slice(0, 24).map((hour) => ({
    time: formatLocalTime(hour.time, timezone, locale),
    temperature: round(convertTemp(hour.temperature, unit), 1),
    rain: hour.precipitationProbability ?? 0,
  }));

  return (
    <div className="glass rounded-2xl p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-bold text-ink">{t('hourlyTitle')}</h3>
        <span className="text-[10px] font-semibold uppercase tracking-widest text-accent">{tempUnit(unit)}</span>
      </div>
      <div className="h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
            <defs>
              <linearGradient id="hourlyTemp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgb(var(--theme-chart))" stopOpacity={0.4} />
                <stop offset="100%" stopColor="rgb(var(--theme-chart))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgb(var(--theme-border) / 0.16)" strokeDasharray="3 6" vertical={false} />
            <XAxis dataKey="time" tick={{ fontSize: 9, fill: 'rgb(var(--muted))' }} axisLine={false} tickLine={false} interval={3} />
            <YAxis tick={{ fontSize: 10, fill: 'rgb(var(--muted))' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Area type="monotone" dataKey="temperature" name={t('chartTemp')} stroke="rgb(var(--theme-chart))" strokeWidth={2.5} fill="url(#hourlyTemp)" />
            <Bar dataKey="rain" name={t('chartRain')} fill="rgb(var(--theme-secondary))" fillOpacity={0.28} radius={[3, 3, 0, 0]} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function DailyChart({ days, timezone }: { days: DailyPoint[]; timezone: string }) {
  const t = useTranslations('weather');
  const { unit, locale } = useApp();
  const data = days.slice(0, 10).map((day) => ({
    date: formatLocalDate(day.date, timezone, locale).split(',')[0] ?? day.date,
    max: round(convertTemp(day.max, unit), 1),
    min: round(convertTemp(day.min, unit), 1),
    rain: day.precipitationProbability ?? 0,
  }));

  return (
    <div className="glass rounded-2xl p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-bold text-ink">{t('dailyTitle')}</h3>
        <span className="text-[10px] font-semibold uppercase tracking-widest text-accent">{tempUnit(unit)}</span>
      </div>
      <div className="h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
            <CartesianGrid stroke="rgb(var(--theme-border) / 0.16)" strokeDasharray="3 6" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 9, fill: 'rgb(var(--muted))' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: 'rgb(var(--muted))' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="max" name={t('high')} fill="rgb(var(--theme-chart))" fillOpacity={0.75} radius={[5, 5, 0, 0]} />
            <Bar dataKey="min" name={t('low')} fill="rgb(var(--theme-surface))" fillOpacity={0.45} radius={[5, 5, 0, 0]} />
            <Line type="monotone" dataKey="rain" name={t('rainProbability')} stroke="rgb(var(--theme-secondary))" strokeWidth={2} dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function OutlookChart({ days, timezone }: { days: OutlookDay[]; timezone: string }) {
  const t = useTranslations('weather');
  const { unit, locale } = useApp();
  const data = days.map((day) => ({
    date: formatLocalDate(day.date, timezone, locale).split(',')[0] ?? day.date,
    max: day.max != null ? round(convertTemp(day.max, unit), 1) : null,
    min: day.min != null ? round(convertTemp(day.min, unit), 1) : null,
  }));

  return (
    <div className="glass rounded-2xl p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-bold text-ink">{t('outlookTitle')}</h3>
        <span className="rounded-full border border-accent2/30 bg-accent2/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-accent2">{t('estimate')}</span>
      </div>
      <div className="h-[240px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
            <defs>
              <linearGradient id="outlookMax" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgb(var(--theme-chart))" stopOpacity={0.45} />
                <stop offset="100%" stopColor="rgb(var(--theme-chart))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgb(var(--theme-border) / 0.16)" strokeDasharray="3 6" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 9, fill: 'rgb(var(--muted))' }} axisLine={false} tickLine={false} interval={4} />
            <YAxis tick={{ fontSize: 10, fill: 'rgb(var(--muted))' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Area type="monotone" dataKey="max" name={t('high')} stroke="rgb(var(--theme-chart))" strokeWidth={2} fill="url(#outlookMax)" connectNulls />
            <Area type="monotone" dataKey="min" name={t('low')} stroke="rgb(var(--theme-secondary))" strokeWidth={1.5} fill="transparent" connectNulls />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-3 text-[10px] leading-relaxed text-muted">{t('outlookNote')}</p>
    </div>
  );
}

export function HistoryChart({ days }: { days: HistoricalDay[] }) {
  const t = useTranslations('weather');
  const { unit } = useApp();
  const data = days.map((day) => ({
    date: day.date.slice(5),
    max: round(convertTemp(day.max, unit), 1),
    min: round(convertTemp(day.min, unit), 1),
  }));

  return (
    <div className="glass rounded-2xl p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-bold text-ink">{t('historyTitle')}</h3>
        <span className="rounded-full border border-line/20 bg-panel/60 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-muted">{t('observed')}</span>
      </div>
      <div className="h-[200px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
            <CartesianGrid stroke="rgb(var(--theme-border) / 0.16)" strokeDasharray="3 6" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 9, fill: 'rgb(var(--muted))' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: 'rgb(var(--muted))' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Area type="monotone" dataKey="max" name={t('high')} stroke="rgb(var(--theme-chart))" strokeWidth={2} fill="rgb(var(--theme-chart))" fillOpacity={0.15} />
            <Area type="monotone" dataKey="min" name={t('low')} stroke="rgb(var(--theme-secondary))" strokeWidth={2} fill="rgb(var(--theme-secondary))" fillOpacity={0.08} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-3 text-[10px] text-muted">{t('historicNote')}</p>
    </div>
  );
}
