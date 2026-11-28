'use client';

import { useTranslations } from 'next-intl';
import { Compass, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { GlobeView } from '@/components/globe/globe-view';
import { LocationSpotlight } from '@/components/weather/location-spotlight';
import { ScenicCountryPanel } from '@/components/weather/scenic-country-panel';
import { countrySlugForPlace } from '@/lib/place';
import type { AirQuality, GlobalObservation, Place, WeatherBundle } from '@/types';

export function HeroSection({
  observations,
  place,
  weather,
  air,
  isFavorite,
  onToggleFavorite,
}: {
  observations: GlobalObservation[];
  place: Place;
  weather: WeatherBundle;
  air: AirQuality | null;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}) {
  const t = useTranslations();
  const td = useTranslations('dashboard');
  const countrySlug = countrySlugForPlace(place);

  return (
    <section id="hero" className="noise relative scroll-mt-24 overflow-hidden pt-8 sm:pt-10">
      <div className="pointer-events-none absolute -start-40 top-0 h-[520px] w-[520px] animate-aurora rounded-full bg-accent/10 blur-[130px]" />
      <div className="pointer-events-none absolute -end-32 top-40 h-[440px] w-[440px] rounded-full bg-accent2/10 blur-[140px]" />

      <div className="relative mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge tone="accent" className="mb-3 gap-1.5">
              <Sparkles className="h-3 w-3" />
              {t('hero.badge')}
            </Badge>
            <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl xl:text-5xl">
              {t('hero.titleA')} <span className="text-gradient">{t('hero.titleB')}</span>
            </h1>
          </div>
          <p className="max-w-lg text-xs leading-relaxed text-muted sm:text-sm">{td('heroIntro')}</p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <GlobeView observations={observations} mode="dashboard" />
            <p className="mt-2 flex items-center gap-1.5 text-center text-[10px] text-muted/70">
              <Compass className="h-3 w-3" />
              {td('globeNote')}
            </p>
          </div>

          <div className="flex min-w-0 flex-col gap-4 lg:col-span-5">
            <LocationSpotlight
              place={place}
              weather={weather}
              air={air}
              isFavorite={isFavorite}
              onToggleFavorite={onToggleFavorite}
            />
            <ScenicCountryPanel key={countrySlug} slug={countrySlug} compact />
          </div>
        </div>
      </div>
    </section>
  );
}
