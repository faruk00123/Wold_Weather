'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { ArrowRight, CloudRain, Moon, Sparkles, Thermometer, Wind } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { WeatherIcon } from '@/components/weather/weather-icon';
import { useApp } from '@/components/providers/app-provider';
import { getRanking } from '@/services/global';
import { observationToPlace } from '@/lib/place';
import {
  convertTemp, flagEmoji, formatTemp, formatWind, round, tempUnit,
} from '@/lib/utils';
import { weatherLabel } from '@/lib/weather-codes';
import type { AirQuality, GlobalDataset, GlobalObservation, WeatherBundle } from '@/types';

function buildInsights(weather: WeatherBundle, air: AirQuality | null) {
  const current = weather.current;
  const yesterday = weather.yesterday;
  const afternoon = weather.hourly.filter((hour) => {
    const hourValue = Number(hour.time.slice(11, 13));
    return hourValue >= 12 && hourValue <= 18;
  });
  const overnight = weather.hourly.slice(0, 12);
  const rainPeak = Math.max(0, ...afternoon.map((hour) => hour.precipitationProbability ?? 0));
  const uvPeak = Math.max(0, ...weather.hourly.slice(0, 24).map((hour) => hour.uvIndex ?? 0));
  const gustPeak = Math.max(current.windGusts, ...weather.daily.slice(0, 2).map((day) => day.windGustsMax ?? 0));
  const overnightDrop = current.temperature - Math.min(...overnight.map((hour) => hour.temperature), current.temperature);
  const yesterdayMean = yesterday ? (yesterday.max + yesterday.min) / 2 : null;

  const insights: Array<{ icon: typeof Thermometer; key: string; values: Record<string, string | number> }> = [];
  if (yesterdayMean != null) {
    insights.push({
      icon: Thermometer,
      key: current.temperature >= yesterdayMean ? 'warmerThanYesterday' : 'coolerThanYesterday',
      values: { delta: Math.abs(round(convertTemp(current.temperature - yesterdayMean, 'celsius'), 1)) },
    });
  }
  insights.push({
    icon: CloudRain,
    key: rainPeak >= 50 ? 'afternoonRainLikely' : 'afternoonRainUnlikely',
    values: { chance: Math.round(rainPeak) },
  });
  if (uvPeak >= 6) {
    insights.push({ icon: Sparkles, key: 'highUv', values: { uv: uvPeak.toFixed(1) } });
  }
  if (gustPeak >= 40) {
    insights.push({ icon: Wind, key: 'strongGusts', values: { gust: Math.round(gustPeak) } });
  }
  if (overnightDrop >= 4) {
    insights.push({ icon: Moon, key: 'overnightDrop', values: { drop: round(overnightDrop, 1) } });
  }
  if (air?.usAqi != null && air.usAqi > 100) {
    insights.push({ icon: Wind, key: 'poorAir', values: { aqi: Math.round(air.usAqi) } });
  }
  return insights;
}

export function SmartInsights({
  weather,
  air,
  dataset,
  activeObservation,
}: {
  weather: WeatherBundle;
  air: AirQuality | null;
  dataset: GlobalDataset;
  activeObservation: GlobalObservation | null;
}) {
  const t = useTranslations();
  const td = useTranslations('dashboard');
  const tc = useTranslations('conditions');
  const { unit, windUnit, locale, selectPlace } = useApp();
  const insights = useMemo(() => buildInsights(weather, air), [weather, air]);

  const comparison = useMemo(() => {
    const keys = ['hottest', 'coldest', 'windiest', 'wettest'] as const;
    const picked = keys
      .map((key) => getRanking(dataset, key, 1)[0]?.observation)
      .filter((item): item is GlobalObservation => Boolean(item));
    const unique = picked.filter((item, index) => picked.findIndex((other) => other.id === item.id) === index);
    const activeId = activeObservation?.id;
    return [activeObservation, ...unique.filter((item) => item.id !== activeId)].filter(Boolean).slice(0, 5) as GlobalObservation[];
  }, [dataset, activeObservation]);

  return (
    <div className="space-y-4">
      <section className="glass rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-ink">{td('insightsTitle')}</h3>
            <p className="mt-0.5 text-[10px] text-muted">{td('insightsNote')}</p>
          </div>
          <Badge tone="accent"><Sparkles className="h-3 w-3" /> {insights.length}</Badge>
        </div>

        <ul className="mt-4 space-y-2">
          {insights.map((insight, index) => {
            const Icon = insight.icon;
            return (
              <li key={`${insight.key}-${index}`} className="flex gap-2.5 rounded-xl border border-line/10 bg-panel/25 p-3">
                <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent">
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <p className="text-[11px] leading-relaxed text-ink/85">
                  {td(insight.key, Object.fromEntries(Object.entries({
                    ...insight.values,
                    delta: typeof insight.values.delta === 'number' ? `${insight.values.delta}${tempUnit(unit)}` : insight.values.delta,
                    drop: typeof insight.values.drop === 'number' ? `${insight.values.drop}${tempUnit(unit)}` : insight.values.drop,
                  }).filter(([, value]) => value !== undefined)) as Record<string, string | number>)}
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="glass rounded-2xl p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-ink">{td('comparisonTitle')}</h3>
            <p className="mt-0.5 text-[10px] text-muted">{td('comparisonNote')}</p>
          </div>
          <Badge tone="neutral">{comparison.length} {td('cities')}</Badge>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-start text-xs">
            <thead>
              <tr className="border-b border-line/12 text-[9px] font-bold uppercase tracking-wider text-muted">
                <th className="pb-2 text-start">{t('rankings.location')}</th>
                <th className="pb-2 text-end">{t('weather.high')}</th>
                <th className="pb-2 text-end">{t('weather.wind')}</th>
                <th className="pb-2 text-end">{t('weather.humidity')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/10">
              {comparison.map((item) => {
                const isActive = item.id === activeObservation?.id;
                return (
                  <tr
                    key={item.id}
                    onClick={() => selectPlace(observationToPlace(item), { navigate: false })}
                    className={`cursor-pointer transition-colors hover:bg-accent/5 ${isActive ? 'bg-accent/10' : ''}`}
                  >
                    <td className="py-2.5">
                      <span className="flex items-center gap-2">
                        <span aria-hidden="true">{flagEmoji(item.countryCode)}</span>
                        <WeatherIcon code={item.weatherCode} isDay={item.isDay} size={16} />
                        <span className={`truncate ${isActive ? 'font-bold text-accent' : 'text-ink'}`}>{item.name}</span>
                        {isActive && <ArrowRight className="h-3 w-3 text-accent" />}
                      </span>
                      <span className="block truncate ps-9 text-[9px] text-muted">
                        {tc(String(item.weatherCode), { fallback: weatherLabel(item.weatherCode) })}
                      </span>
                    </td>
                    <td className="py-2.5 text-end font-mono text-[11px] text-amber-200">{formatTemp(item.max, unit)}</td>
                    <td className="py-2.5 text-end font-mono text-[11px] text-muted">{formatWind(item.windSpeed, windUnit)}</td>
                    <td className="py-2.5 text-end font-mono text-[11px] text-muted">{Math.round(item.humidity)}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[10px] leading-relaxed text-muted/80">{td('localTimes', { locale: locale.toUpperCase() })}</p>
      </section>
    </div>
  );
}
