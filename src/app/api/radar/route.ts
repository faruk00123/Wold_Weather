import { clientIp, errorResponse, rateLimit } from '@/lib/http';
import { getRadar } from '@/services/radar';

export async function GET(request: Request) {
  if (!rateLimit(`radar:${clientIp(request)}`, 40)) return errorResponse('Rate limit reached', 429);
  const radar = await getRadar();
  return Response.json(radar, { headers: { 'cache-control': 'public, max-age=120, stale-while-revalidate=600' } });
}
