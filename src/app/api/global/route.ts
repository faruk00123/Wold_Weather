import { clientIp, errorResponse, rateLimit } from '@/lib/http';
import { getGlobalDataset } from '@/services/global';

export async function GET(request: Request) {
  if (!rateLimit(`global:${clientIp(request)}`, 40)) return errorResponse('Rate limit reached', 429);
  const dataset = await getGlobalDataset();
  return Response.json(dataset, {
    status: dataset.stale ? 503 : 200,
    headers: { 'cache-control': 'public, max-age=120, stale-while-revalidate=900' },
  });
}
