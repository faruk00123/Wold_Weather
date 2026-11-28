import { z } from 'zod';
import { clientIp, errorResponse, rateLimit } from '@/lib/http';
import { getGlobalDataset, getRanking } from '@/services/global';
import type { RankingKey } from '@/types';

const KEYS: RankingKey[] = ['hottest', 'coldest', 'wettest', 'windiest', 'humid', 'driest', 'uv', 'snowiest'];

const schema = z.object({ key: z.enum(KEYS).optional(), limit: z.coerce.number().min(1).max(50).optional() });

export async function GET(request: Request) {
  if (!rateLimit(`rankings:${clientIp(request)}`, 50)) return errorResponse('Rate limit reached', 429);
  const parsed = schema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) return errorResponse('Invalid ranking key', 400);
  const dataset = await getGlobalDataset();
  const keys = parsed.data.key ? [parsed.data.key] : KEYS;
  const rankings = Object.fromEntries(keys.map((key) => [key, getRanking(dataset, key, parsed.data.limit ?? 10)]));
  return Response.json({
    rankings,
    fetchedAt: dataset.fetchedAt,
    count: dataset.count,
    source: dataset.source,
    note: 'Comparisons are limited to the monitored city sample.',
  });
}
