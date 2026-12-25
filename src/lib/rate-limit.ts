/**
 * In-memory sliding-window rate limiter keyed by user ID + scope.
 * Keeps AI endpoints safe from accidental bursts and free-tier exhaustion.
 * Note: For multi-instance production deployments, back this with Redis or DB.
 */

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const buckets = new Map<string, number[]>();

function pruneOld(timestamps: number[], windowStart: number): number[] {
  return timestamps.filter((t) => t > windowStart);
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number,
  now = Date.now(),
): RateLimitResult {
  const windowStart = now - windowMs;
  const existing = buckets.get(key) ?? [];
  const active = pruneOld(existing, windowStart);

  if (active.length >= maxRequests) {
    const oldest = active[0];
    const retryAfterMs = Math.max(1000, oldest + windowMs - now);
    buckets.set(key, active);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
    };
  }

  active.push(now);
  buckets.set(key, active);

  // Light periodic cleanup to avoid unbounded map growth
  if (buckets.size > 500) {
    for (const [bucketKey, times] of buckets.entries()) {
      const cleaned = pruneOld(times, windowStart);
      if (cleaned.length === 0) {
        buckets.delete(bucketKey);
      } else {
        buckets.set(bucketKey, cleaned);
      }
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - active.length),
    retryAfterSeconds: 0,
  };
}

export function resetRateLimitsForTests(): void {
  buckets.clear();
}
