import { z } from 'zod';
import { clientIp, errorResponse, rateLimit } from '@/lib/http';
import { getWeatherBundle } from '@/services/weather';
import { placeFromParams } from '@/services/geocoding';

const coordsSchema = z.object({
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  name: z.string().max(120).optional(),
  country: z.string().max(120).optional(),
  countryCode: z.string().max(4).optional(),
  countrySlug: z.string().max(120).optional(),
  region: z.string().max(120).optional(),
  timezone: z.string().max(80).optional(),
});

export async function GET(request: Request) {
  if (!rateLimit(`weather:${clientIp(request)}`, 80)) {
    return errorResponse('Too many weather requests. Please slow down.', 429);
  }
  const parsed = coordsSchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) return errorResponse('Valid latitude and longitude are required', 400);

  try {
    const bundle = await getWeatherBundle(placeFromParams(parsed.data));
    return Response.json(bundle, {
      headers: { 'cache-control': 'public, max-age=120, stale-while-revalidate=900' },
    });
  } catch (error) {
    return errorResponse('Weather data is temporarily unavailable', 502, error instanceof Error ? error.message : undefined);
  }
}
