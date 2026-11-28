'use client';

import { useTranslations } from 'next-intl';
import { Heart, MapPin, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { WeatherIcon } from '@/components/weather/weather-icon';
import { useApp } from '@/components/providers/app-provider';
import { countryForPlace } from '@/lib/place';
import {
  compassDirection, flagEmoji, formatLocalDate, formatLocalTime, formatTemp, round,
} from '@/lib/utils';
import { weatherLabel } from '@/lib/weather-codes';
import type { AirQuality, Place, WeatherBundle } from '@/types';

function summaryKey(weather: WeatherBundle, air: AirQuality | null): { key: string; values: Record<string, string | number> } {
  const current = weather.current;
  const today = weather.daily[0];
  const nextHours = weather.hourly.slice(0, 12);
  const rainPeak = Math.max(0, ...nextHours.map((hour) => hour.precipitationProbability ?? 0));
  const uv = Math.max(current.uvIndex ?? 0, today?.uvIndexMax ?? 0);

  if (rainPeak >= 70) return { key: 'summaryRain', values: { chance: Math.round(rainPeak) } };
  if (uv >= 8) return { key: 'summaryUv', values: { uv: uv.toFixed(1) } };
  if (current.windGusts >= 45) return { key: 'summaryWind', values: { gust: Math.round(current.windGusts) } };
  if (air?.usAqi != null && air.usAqi >= 101) return { key: 'summaryAir', values: { aqi: Math.round(air.usAqi) } };
  if (today && current.temperature >= today.max - 1.5) return { key: 'summaryWarm', values: { high: today.max } };
  if (today && current.temperature <= today.min + 1.5) return { key: 'summaryCool', values: { low: today.min } };
  return {
    key: 'summaryCalm',
    values: { humidity: Math.round(current.relativeHumidity), wind: round(current.windSpeed, 0) },
  };
}

export function LocationSpotlight({
  place,
  weather,
  air,
  isFavorite,
  onToggleFavorite,
}: {
  place: Place;
  weather: WeatherBundle;
  air: AirQuality | null;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}) {
  const t = useTranslations();
  const td = useTranslations('dashboard');
  const tc = useTranslations('conditions');
  const { unit, windUnit, locale } = useApp();
  const current = weather.current;
  const today = weather.daily[0];
  const country = countryForPlace(place);
  const condition = tc(String(current.weatherCode), { fallback: weatherLabel(current.weatherCode) });
  const summary = summaryKey(weather, air);

  return (
    <section className="glass noise relative overflow-hidden rounded-3xl p-5 sm:p-6">
      <div className="pointer-events-none absolute -end-20 -top-24 h-72 w-72 rounded-full bg-accent/15 blur-[100px]" />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <span className="text-3xl leading-none" aria-hidden="true">{flagEmoji(place.countryCode || country?.iso2 || '')}</span>
            <div className="min-w-0">
              <h2 className="truncate font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-ink sm:text-3xl">{place.name}</h2>
              <p className="truncate text-[11px] text-muted">
                {[place.admin1, place.country || country?.name].filter(Boolean).join(' · ')}
              </p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <Badge tone="accent">{formatLocalTime(current.time, weather.timezone, locale)} · {formatLocalDate(current.time, weather.timezone, locale)}</Badge>
            <Badge tone="neutral"><MapPin className="h-2.5 w-2.5" />{Math.abs(place.latitude).toFixed(2)}°{place.latitude >= 0 ? 'N' : 'S'} {Math.abs(place.longitude).toFixed(2)}°{place.longitude >= 0 ? 'E' : 'W'}</Badge>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleFavorite}
          aria-label={isFavorite ? td('removeFavorite') : td('addFavorite')}
          title={isFavorite ? td('removeFavorite') : td('addFavorite')}
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border transition-colors ${isFavorite ? 'border-accent2/50 bg-accent2/15 text-accent2' : 'border-line/15 bg-panel/40 text-muted hover:border-accent2/40 hover:text-accent2'}`}
        >
          <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="relative mt-6 flex items-center gap-4">
        <WeatherIcon code={current.weatherCode} isDay={current.isDay} size={56} />
        <div>
          <p className="font-[family-name:var(--font-display)] text-6xl font-bold leading-none tracking-tight text-gradient sm:text-7xl">
            {formatTemp(current.temperature, unit)}
          </p>
          <p className="mt-2 text-xs text-muted">{condition} · {t('weather.feelsLike')} {formatTemp(current.apparentTemperature, unit)}</p>
        </div>
      </div>

      <div className="relative mt-5 grid grid-cols-3 gap-2 rounded-2xl border border-line/10 bg-panel/25 p-3">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-widest text-muted">{t('weather.high')}</p>
          <p className="mt-1 font-mono text-sm font-bold text-amber-300">{formatTemp(today?.max, unit)}</p>
        </div>
        <div className="border-x border-line/10 px-2">
          <p className="text-[9px] font-bold uppercase tracking-widest text-muted">{t('weather.low')}</p>
          <p className="mt-1 font-mono text-sm font-bold text-sky-300">{formatTemp(today?.min, unit)}</p>
        </div>
        <div className="text-end">
          <p className="text-[9px] font-bold uppercase tracking-widest text-muted">{t('weather.wind')}</p>
          <p className="mt-1 font-mono text-sm font-bold text-ink">
            {round(current.windSpeed, 0)} {windUnit === 'kmh' ? 'km/h' : windUnit === 'mph' ? 'mph' : 'm/s'}
          </p>
          <p className="text-[9px] text-muted">{compassDirection(current.windDirection)}</p>
        </div>
      </div>

      <div className="relative mt-4 flex gap-2.5 rounded-2xl border border-accent/20 bg-accent/[0.07] p-3">
        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
        <p className="text-[11px] leading-relaxed text-ink/85">
          {td(summary.key, Object.fromEntries(Object.entries({
            ...summary.values,
            high: typeof summary.values.high === 'number' ? formatTemp(summary.values.high, unit) : undefined,
            low: typeof summary.values.low === 'number' ? formatTemp(summary.values.low, unit) : undefined,
          }).filter(([, value]) => value !== undefined)) as Record<string, string | number>)}
        </p>
      </div>
    </section>
  );
}
