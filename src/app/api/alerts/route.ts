import { clientIp, errorResponse, rateLimit } from '@/lib/http';
import { getAlerts } from '@/services/alerts';

export async function GET(request: Request) {
  if (!rateLimit(`alerts:${clientIp(request)}`, 40)) return errorResponse('Rate limit reached', 429);
  try {
    const bundle = await getAlerts();
    return Response.json(bundle, { headers: { 'cache-control': 'public, max-age=120, stale-while-revalidate=600' } });
  } catch (error) {
    return errorResponse('Alerts are unavailable', 502, error instanceof Error ? error.message : undefined);
  }
}
