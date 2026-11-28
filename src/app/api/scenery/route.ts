import { z } from 'zod';
import { getScenery, type SceneryBundle } from '@/data/scenery';
import { clientIp, errorResponse, rateLimit } from '@/lib/http';

const querySchema = z.object({
  slug: z
    .string()
    .trim()
    .max(64)
    .regex(/^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$/)
    .optional()
    .default('global')
    .transform((value) => value.toLowerCase()),
});

const CACHE_HEADERS = { 'cache-control': 'public, s-maxage=3600, stale-while-revalidate=21600' };

function emptyBundle(slug: string): SceneryBundle {
  return {
    slug,
    landmarks: [],
    items: [],
    fetchedAt: new Date().toISOString(),
    source: 'Wikimedia Commons',
    sourceUrl: 'https://commons.wikimedia.org/wiki/Main_Page',
  };
}

export async function GET(request: Request) {
  if (!rateLimit(`scenery:${clientIp(request)}`, 30, 60_000)) {
    return errorResponse('Too many scenery requests. Please slow down.', 429);
  }

  const parsed = querySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) return errorResponse('Invalid country slug', 400);

  try {
    const bundle = await getScenery(parsed.data.slug);
    return Response.json(bundle, { headers: CACHE_HEADERS });
  } catch {
    return Response.json(emptyBundle(parsed.data.slug), {
      headers: { 'cache-control': 'public, max-age=60' },
    });
  }
}
