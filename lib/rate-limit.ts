import { db } from "@/lib/db";

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  /** Seconds until the window resets. */
  retryAfter: number;
}

/**
 * Fixed-window counter stored in Postgres. No extra service needed.
 * Swap this file for Upstash Redis later without changing callers.
 */
export async function rateLimit(scope: string, id: string, limit: number, windowSeconds: number): Promise<RateLimitResult> {
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const windowStart = Math.floor(now / windowMs) * windowMs;
  const expiresAt = new Date(windowStart + windowMs);
  const key = `${scope}:${id}:${windowStart}`;

  const row = await db.rateLimit.upsert({
    where: { key },
    create: { key, count: 1, expiresAt },
    update: { count: { increment: 1 } },
  });

  // Cheap cleanup: about 1% of calls remove expired rows.
  if (Math.random() < 0.01) {
    void db.rateLimit.deleteMany({ where: { expiresAt: { lt: new Date(now) } } }).catch(() => {});
  }

  return {
    allowed: row.count <= limit,
    limit,
    remaining: Math.max(0, limit - row.count),
    retryAfter: Math.max(1, Math.ceil((expiresAt.getTime() - now) / 1000)),
  };
}
