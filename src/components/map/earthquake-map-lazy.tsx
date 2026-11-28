'use client';

import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';
import type { Earthquake } from '@/types';

const EarthquakeMap = dynamic(() => import('./earthquake-map'), {
  ssr: false,
  loading: () => <Skeleton className="h-[460px] w-full rounded-2xl" />,
});

export function EarthquakeMapLazy({ earthquakes }: { earthquakes: Earthquake[] }) {
  return <EarthquakeMap earthquakes={earthquakes} />;
}
