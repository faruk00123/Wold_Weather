/**
 * Small, dependency-free HTTP helpers for server-side data access.
 * All third-party calls go through here so timeouts, retries and caching stay consistent.
 */

const DEBUG = process.env.WEATHERVERSE_DEBUG === 'true';

export class UpstreamError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly url?: string,
  ) {
    super(message);
    this.name = 'UpstreamError';
  }
}

interface FetchJsonOptions {
  revalidate?: number;
  timeoutMs?: number;
  retries?: number;
  headers?: Record<string, string>;
}

export async function fetchJson<T>(
  url: string,
  options: FetchJsonOptions = {},
): Promise<T> {
  const { revalidate = 600, timeoutMs = 9000, retries = 2, headers = {} } = options;
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { accept: 'application/json', ...headers },
        signal: AbortSignal.timeout(timeoutMs),
        next: { revalidate },
      });

      if (!response.ok) {
        throw new UpstreamError(`Upstream responded ${response.status}`, response.status, url);
      }

      const payload = (await response.json()) as T;
      if (payload && typeof payload === 'object' && 'error' in payload && (payload as { error?: unknown }).error) {
        const reason = (payload as { reason?: string }).reason ?? 'Upstream reported an error';
        throw new UpstreamError(reason, response.status, url);
      }
      return payload;
    } catch (error) {
      lastError = error;
      if (attempt < retries && !(error instanceof UpstreamError && error.status === 404)) {
        await new Promise((resolve) => setTimeout(resolve, 120 * (attempt + 1)));
      }
    }
  }

  if (DEBUG) console.error('[weatherverse] fetch failed', url, lastError);
  throw lastError instanceof Error
    ? lastError
    : new UpstreamError('Unable to reach upstream data provider', undefined, url);
}

interface Bucket {
  tokens: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

/** Best-effort in-process rate limiter. Serverless instances have independent buckets. */
export function rateLimit(key: string, limit = 60, windowMs = 60_000) {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    buckets.set(key, { tokens: limit - 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.tokens <= 0) return false;
  bucket.tokens -= 1;
  return true;
}

export function clientIp(request: Request) {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  );
}

interface CacheEntry<T> {
  value: T;
  expires: number;
}

const memoryCache = new Map<string, CacheEntry<unknown>>();

/** Short in-memory memo used to coalesce repeated route-handler work per instance. */
export async function memoize<T>(key: string, ttlMs: number, loader: () => Promise<T>): Promise<T> {
  const hit = memoryCache.get(key);
  if (hit && hit.expires > Date.now()) return hit.value as T;
  const value = await loader();
  memoryCache.set(key, { value, expires: Date.now() + ttlMs });
  return value;
}

export function errorResponse(message: string, status = 500, detail?: string) {
  return Response.json(
    { error: message, ...(detail && DEBUG ? { detail } : {}) },
    { status, headers: { 'cache-control': 'no-store' } },
  );
}
