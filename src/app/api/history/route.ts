import { z } from 'zod';
import { clientIp, errorResponse, rateLimit } from '@/lib/http';
import { getHistoricalComparison } from '@/services/weather';
import { placeFromParams } from '@/services/geocoding';

const schema = z.object({
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  name: z.string().optional(),
  country: z.string().optional(),
  countryCode: z.string().optional(),
});

export async function GET(request: Request) {
  if (!rateLimit(`history:${clientIp(request)}`, 40)) return errorResponse('Rate limit reached', 429);
  const parsed = schema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) return errorResponse('Invalid coordinates', 400);
  try {
    const days = await getHistoricalComparison(placeFromParams(parsed.data));
    return Response.json({ days, source: 'Open-Meteo Archive API', sourceUrl: 'https://open-meteo.com/en/docs/historical-weather-api' });
  } catch (error) {
    return errorResponse('Historical data is unavailable', 502, error instanceof Error ? error.message : undefined);
  }
}
