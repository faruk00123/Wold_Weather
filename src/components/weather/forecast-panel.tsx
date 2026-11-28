'use client';

import { useTranslations } from 'next-intl';
import { CalendarRange, ChevronDown, CloudRain, Wind } from 'lucide-react';
import { HourlyChart, HistoryChart, OutlookChart } from '@/components/charts/forecast-charts';
import { WeatherIcon } from '@/components/weather/weather-icon';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/components/providers/app-provider';
import {
  formatLocalDate, formatTemp, formatWind, round,
} from '@/lib/utils';
import { weatherLabel } from '@/lib/weather-codes';
import type { HistoricalDay, OutlookDay, WeatherBundle } from '@/types';

export function ForecastPanel({
  weather,
  outlook,
  history,
}: {
  weather: WeatherBundle;
  outlook: OutlookDay[] | null;
  history: HistoricalDay[];
}) {
  const t = useTranslations();
  const td = useTranslations('dashboard');
  const tc = useTranslations('conditions');
  const { unit, windUnit, locale } = useApp();
  const days = weather.daily.slice(0, 10);
  const values = days.flatMap((day) => [day.min, day.max]);
  const globalMin = Math.min(...values);
  const globalMax = Math.max(...values);
  const span = Math.max(1, globalMax - globalMin);

  return (
    <div className="space-y-4">
      <HourlyChart hours={weather.hourly} timezone={weather.timezone} />

      <section className="glass rounded-2xl p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-ink">{t('weather.dailyTitle')}</h3>
            <p className="mt-0.5 text-[10px] text-muted">{td('shortRangeNote')}</p>
          </div>
          <Badge tone="accent">{t('common.forecast')} · Open-Meteo</Badge>
        </div>

        <ul className="divide-y divide-line/10">
          {days.map((day, index) => {
            const condition = tc(String(day.weatherCode), { fallback: weatherLabel(day.weatherCode) });
            const left = ((day.min - globalMin) / span) * 100;
            const width = Math.max(6, ((day.max - day.min) / span) * 100);
            return (
              <li key={day.date} className="grid grid-cols-[minmax(90px,1fr)_auto_minmax(130px,1.4fr)_auto] items-center gap-2 py-2.5 text-xs sm:gap-3">
                <span className="truncate font-semibold text-ink">
                  {index === 0 ? t('common.today') : formatLocalDate(day.date, weather.timezone, locale)}
                </span>
                <span className="flex items-center gap-1.5" title={condition}>
                  <WeatherIcon code={day.weatherCode} isDay size={20} />
                  <span className="hidden truncate text-[10px] text-muted sm:inline">{condition}</span>
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-mono text-[10px] text-muted">
                    {formatTemp(day.min, unit)} — {formatTemp(day.max, unit)}
                  </span>
                  <span className="relative mt-1.5 block h-1.5 rounded-full bg-line/15">
                    <span
                      className="absolute inset-y-0 rounded-full bg-gradient-to-r from-sky-400 via-accent to-amber-400"
                      style={{ left: `${left}%`, width: `${Math.min(100 - left, width)}%` }}
                    />
                  </span>
                </span>
                <span className="text-end">
                  <span className="flex items-center justify-end gap-1 text-[10px] font-semibold text-sky-300">
                    <CloudRain className="h-3 w-3" />{Math.round(day.precipitationProbability ?? 0)}%
                  </span>
                  <span className="mt-0.5 flex items-center justify-end gap-1 font-mono text-[9px] text-muted">
                    <Wind className="h-2.5 w-2.5" />{formatWind(day.windSpeedMax, windUnit)}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <details className="glass group rounded-2xl">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 text-xs font-bold text-ink sm:p-5">
          <span className="flex items-center gap-2">
            <CalendarRange className="h-4 w-4 text-accent2" />
            {td('outlookTitle')}
          </span>
          <span className="flex items-center gap-2">
            <Badge tone="neutral">{t('common.estimate')}</Badge>
            <ChevronDown className="h-4 w-4 text-muted transition-transform group-open:rotate-180" />
          </span>
        </summary>
        <div className="space-y-4 border-t border-line/10 p-4 pt-0 sm:p-5">
          <p className="pt-4 text-[11px] leading-relaxed text-muted">{td('outlookDisclaimer')}</p>
          {outlook && outlook.length > 0 ? (
            <OutlookChart days={outlook} timezone={weather.timezone} />
          ) : (
            <p className="rounded-xl border border-line/12 bg-panel/30 p-5 text-center text-xs text-muted">{t('weather.noData')}</p>
          )}
          {history.length > 0 && <HistoryChart days={history} />}
          <p className="text-[10px] leading-relaxed text-muted/80">
            {td('archiveNote')} {history.length ? `${round(history[history.length - 1]?.max ?? 0, 1)}° / ${round(history[history.length - 1]?.min ?? 0, 1)}°` : ''}
          </p>
        </div>
      </details>
    </div>
  );
}
