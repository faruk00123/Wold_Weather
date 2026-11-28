import { z } from 'zod';
import { clientIp, errorResponse, rateLimit } from '@/lib/http';
import { isLocale } from '@/i18n/config';
import { searchPlaces, popularPlaces } from '@/services/geocoding';
import type { NormalizedPlace } from '@/types';

const querySchema = z.object({
  q: z.string().max(120).optional().default(''),
  lang: z.string().max(8).optional().default('en'),
});

export async function GET(request: Request) {
  if (!rateLimit(`geocode:${clientIp(request)}`, 45)) {
    return errorResponse('Too many search requests. Please slow down.', 429);
  }
  const parsed = querySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) return errorResponse('Invalid search query', 400);

  const { q, lang } = parsed.data;
  if (q.trim().length < 2) {
    return Response.json({
      places: popularPlaces(),
      query: q,
      fetchedAt: new Date().toISOString(),
      source: 'Weatherverse city index',
      sourceUrl: 'https://open-meteo.com/en/docs/geocoding-api',
    } satisfies { places: NormalizedPlace[]; query: string; fetchedAt: string; source: string; sourceUrl: string });
  }

  try {
    const result = await searchPlaces(q, isLocale(lang) ? lang : 'en');
    return Response.json(result, { headers: { 'cache-control': 'public, max-age=60, stale-while-revalidate=3600' } });
  } catch (error) {
    return errorResponse('Place search is unavailable right now', 502, error instanceof Error ? error.message : undefined);
  }
}
