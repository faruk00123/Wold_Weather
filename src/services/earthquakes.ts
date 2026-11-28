import { z } from 'zod';
import { fetchJson, memoize } from '@/lib/http';
import type { Earthquake } from '@/types';

const USGS_URL = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson';

const featureSchema = z.object({
  id: z.string(),
  properties: z.object({
    mag: z.number().nullable().optional(),
    place: z.string().nullable().optional(),
    time: z.number().nullable().optional(),
    updated: z.number().nullable().optional(),
    url: z.string().nullable().optional(),
    felt: z.number().nullable().optional(),
    tsu: z.number().nullable().optional(),
  }).passthrough(),
  geometry: z.object({
    coordinates: z.array(z.number()),
  }).passthrough(),
});

const responseSchema = z.object({ features: z.array(featureSchema) });

export interface EarthquakeFeed {
  earthquakes: Earthquake[];
  fetchedAt: string;
  source: string;
  sourceUrl: string;
  count: number;
}

export function getEarthquakes(): Promise<EarthquakeFeed> {
  return memoize('earthquake-feed', 60 * 1000, async () => {
    try {
      const parsed = responseSchema.safeParse(await fetchJson<unknown>(USGS_URL, {
        revalidate: 60,
        timeoutMs: 9000,
      }));
      if (!parsed.success) throw new Error('Unexpected USGS response shape');
      const earthquakes = parsed.data.features.map((feature): Earthquake => ({
        id: feature.id,
        magnitude: feature.properties.mag ?? 0,
        place: feature.properties.place ?? 'Unknown location',
        time: new Date(feature.properties.time ?? Date.now()).toISOString(),
        updated: new Date(feature.properties.updated ?? feature.properties.time ?? Date.now()).toISOString(),
        depth: Math.abs(feature.geometry.coordinates[2] ?? 0),
        longitude: feature.geometry.coordinates[0] ?? 0,
        latitude: feature.geometry.coordinates[1] ?? 0,
        url: feature.properties.url ?? USGS_URL,
        felt: feature.properties.felt ?? null,
        tsunami: feature.properties.tsu === 1,
      })).sort((a, b) => b.time.localeCompare(a.time));
      return {
        earthquakes,
        fetchedAt: new Date().toISOString(),
        source: 'USGS Earthquake Hazards Program',
        sourceUrl: USGS_URL,
        count: earthquakes.length,
      };
    } catch {
      return {
        earthquakes: [],
        fetchedAt: new Date().toISOString(),
        source: 'USGS Earthquake Hazards Program',
        sourceUrl: USGS_URL,
        count: 0,
      };
    }
  });
}
