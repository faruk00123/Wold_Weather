import { clientIp, errorResponse, rateLimit } from '@/lib/http';
import { getEarthquakes } from '@/services/earthquakes';

export async function GET(request: Request) {
  if (!rateLimit(`quakes:${clientIp(request)}`, 40)) return errorResponse('Rate limit reached', 429);
  const feed = await getEarthquakes();
  return Response.json(feed, { headers: { 'cache-control': 'public, max-age=60, stale-while-revalidate=300' } });
}
