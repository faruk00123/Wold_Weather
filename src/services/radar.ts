import { z } from 'zod';
import { fetchJson, memoize } from '@/lib/http';
import type { RadarData } from '@/types';

const RAINVIEWER_URL = 'https://api.rainviewer.com/public/weather-maps.json';

const schema = z.object({
  host: z.string().optional(),
  radar: z.object({
    past: z.array(z.object({ time: z.number(), path: z.string() })).optional(),
    nowcast: z.array(z.object({ time: z.number(), path: z.string() })).optional(),
  }).optional(),
});

export function getRadar(): Promise<RadarData> {
  return memoize('radar-feed', 5 * 60 * 1000, async () => {
    const empty: RadarData = {
      updatedAt: new Date().toISOString(),
      frames: [],
      source: 'RainViewer',
      sourceUrl: 'https://www.rainviewer.com/api.html',
    };
    try {
      const parsed = schema.safeParse(await fetchJson<unknown>(RAINVIEWER_URL, {
        revalidate: 300,
        timeoutMs: 8000,
        retries: 1,
      }));
      if (!parsed.success || !parsed.data.radar?.past?.length) return empty;
      const host = parsed.data.host ?? 'https://tilecache.rainviewer.com';
      const frames = [...(parsed.data.radar.past ?? []), ...(parsed.data.radar.nowcast ?? [])]
        .slice(-8)
        .map((frame) => ({
          time: new Date(frame.time * 1000).toISOString(),
          // {z}/{x}/{y} placeholders are replaced by the client tile layer.
          url: `${host}${frame.path.replace(/\/$/, '')}/256/{z}/{x}/{y}/2/1_1.png`,
        }));
      return { ...empty, frames };
    } catch {
      return empty;
    }
  });
}
