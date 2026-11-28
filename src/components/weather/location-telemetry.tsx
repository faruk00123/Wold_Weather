'use client';

import { useTranslations } from 'next-intl';
import {
  Droplets, Gauge, Sun, Sunrise, Wind, WindArrowDown,
} from 'lucide-react';
import {
  compassDirection, convertTemp, convertWind, formatLocalTime, formatTemp, formatWind,
  round, tempUnit,
} from '@/lib/utils';
import { useApp } from '@/components/providers/app-provider';
import type { AirQuality, HistoricalDay, WeatherBundle } from '@/types';

function aqiTone(aqi: number | null) {
  if (aqi == null) return { label: '—', className: 'text-muted' };
  if (aqi <= 50) return { label: 'Good', className: 'text-emerald-300' };
  if (aqi <= 100) return { label: 'Moderate', className: 'text-amber-300' };
  if (aqi <= 150) return { label: 'Unhealthy for sensitive groups', className: 'text-orange-300' };
  return { label: 'Unhealthy', className: 'text-red-300' };
}

export function LocationTelemetry({
  weather,
  air,
  history,
}: {
  weather: WeatherBundle;
  air: AirQuality | null;
  history: HistoricalDay[];
}) {
  const t = useTranslations();
  const td = useTranslations('dashboard');
  const { unit, windUnit, locale } = useApp();
  const current = weather.current;
  const today = weather.daily[0];
  const yesterday = weather.yesterday;
  const archiveDay = history[history.length - 1] ?? null;
  const aqi = aqiTone(air?.usAqi ?? null);
  const uv = current.uvIndex ?? today?.uvIndexMax ?? 0;
  const uvTone = uv >= 8 ? 'text-red-300' : uv >= 6 ? 'text-amber-300' : uv >= 3 ? 'text-yellow-200' : 'text-emerald-300';

  const cards = [
    {
      icon: Droplets,
      label: t('weather.humidity'),
      value: `${Math.round(current.relativeHumidity)}%`,
      detail: `${t('weather.dewPoint')} ${formatTemp(current.dewPoint, unit)}`,
      meter: current.relativeHumidity,
      meterTone: 'bg-sky-400',
    },
    {
      icon: Wind,
      label: t('weather.wind'),
      value: formatWind(current.windSpeed, windUnit),
      detail: `${compassDirection(current.windDirection)} · ${t('weather.gusts')} ${formatWind(current.windGusts, windUnit)}`,
      meter: Math.min(100, (convertWind(current.windSpeed, 'kmh') / 60) * 100),
      meterTone: 'bg-cyan-400',
    },
    {
      icon: Gauge,
      label: `${t('weather.pressure')} / ${t('weather.cloudCover')}`,
      value: `${Math.round(current.pressure)} ${t('common.hPa')}`,
      detail: `${t('weather.cloudCover')} ${Math.round(current.cloudCover)}%`,
      meter: current.cloudCover,
      meterTone: 'bg-indigo-400',
    },
    {
      icon: Sun,
      label: `${t('weather.uvIndex')} / ${t('weather.visibility')}`,
      value: uv.toFixed(1),
      detail: current.visibility != null ? `${round(current.visibility / 1000, 1)} ${t('common.km')}` : '—',
      meter: Math.min(100, (uv / 11) * 100),
      meterTone: 'bg-amber-400',
      valueClass: uvTone,
    },
    {
      icon: Sunrise,
      label: `${t('weather.sunrise')} / ${t('weather.sunset')}`,
      value: `${formatLocalTime(today?.sunrise ?? undefined, weather.timezone, locale)} — ${formatLocalTime(today?.sunset ?? undefined, weather.timezone, locale)}`,
      detail: td('daylight', {
        hours: today?.sunrise && today?.sunset
          ? round((new Date(today.sunset).getTime() - new Date(today.sunrise).getTime()) / 3_600_000, 1)
          : '—',
      }),
    },
    {
      icon: WindArrowDown,
      label: td('airYesterday'),
      value: air?.usAqi != null ? `${Math.round(air.usAqi)} US AQI` : '—',
      detail: `${aqi.label} · PM2.5 ${air?.pm2_5 != null ? `${round(air.pm2_5, 1)} µg/m³` : '—'}`,
      valueClass: aqi.className,
      comparison: yesterday
        ? `${td('yesterday')} ${formatTemp(yesterday.max, unit)} / ${formatTemp(yesterday.min, unit)} · ${td('todayVsYesterday', {
          delta: `${round(convertTemp(current.temperature, unit) - convertTemp((yesterday.max + yesterday.min) / 2, unit), 1)} ${tempUnit(unit)}`,
        })}`
        : archiveDay
          ? `${archiveDay.date} ${formatTemp(archiveDay.max, unit)} / ${formatTemp(archiveDay.min, unit)}`
          : td('noYesterday'),
    },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <article key={`${card.label}-${index}`} className="glass rounded-2xl p-4 transition-colors hover:border-accent/30">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
              <Icon className="h-3.5 w-3.5 text-accent" />
              <span className="truncate">{card.label}</span>
            </div>
            <p className={`mt-3 font-[family-name:var(--font-display)] text-xl font-bold tabular-nums ${card.valueClass ?? 'text-ink'}`}>
              {card.value}
            </p>
            {card.detail && <p className="mt-1 truncate text-[10px] text-muted">{card.detail}</p>}
            {card.meter != null && (
              <div className="mt-3 h-1 overflow-hidden rounded-full bg-line/15">
                <div className={`h-full rounded-full ${card.meterTone}`} style={{ width: `${Math.max(2, Math.min(100, card.meter))}%` }} />
              </div>
            )}
            {card.comparison && <p className="mt-2 border-t border-line/10 pt-2 text-[10px] leading-relaxed text-muted">{card.comparison}</p>}
          </article>
        );
      })}
    </div>
  );
}
