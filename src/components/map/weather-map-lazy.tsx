'use client';

import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';
import type { GlobalObservation, RadarData, WeatherAlert } from '@/types';

const WeatherMap = dynamic(() => import('./weather-map').then((module) => module.WeatherMap), {
  ssr: false,
  loading: () => <Skeleton className="h-[430px] w-full rounded-2xl" />,
});

export function WeatherMapLazy(props: {
  observations: GlobalObservation[];
  alerts?: WeatherAlert[];
  radar?: RadarData | null;
  compact?: boolean;
}) {
  return <WeatherMap {...props} />;
}
