import { NextResponse } from "next/server";

interface BucketEntry {
  timestamps: number[];
}

const buckets = new Map<string, BucketEntry>();
let lastPrune = Date.now();

export interface RateLimitConfig {
  /** Logical route bucket name (e.g. "analyse", "match-replies", "extract-input") */
  namespace: string;
  /** Maximum requests allowed within windowMs per client IP */
  limit: number;
  /** Rolling window duration in milliseconds */
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
}

function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local-unknown";
}

function pruneOldEntries(now: number, maxAgeMs: number) {
  if (now - lastPrune < 60_000) return;
  lastPrune = now;
  for (const [key, entry] of buckets.entries()) {
    const kept = entry.timestamps.filter((t) => now - t < maxAgeMs);
    if (kept.length === 0) {
      buckets.delete(key);
    } else {
      entry.timestamps = kept;
    }
  }
}

/**
 * Sliding-window per-IP rate limiter for API routes (Vercel-safe zero-dependency
 * protection to prevent accidental quota drains).
 */
export function checkRateLimit(
  req: Request,
  config: RateLimitConfig
): RateLimitResult {
  const now = Date.now();
  pruneOldEntries(now, Math.max(config.windowMs, 10 * 60_000));

  const ip = getClientIp(req);
  const key = `${config.namespace}:${ip}`;
  const entry = buckets.get(key) ?? { timestamps: [] };
  const windowStart = now - config.windowMs;

  const recent = entry.timestamps.filter((ts) => ts > windowStart);

  if (recent.length >= config.limit) {
    const oldest = recent[0] ?? now;
    const resetAt = oldest + config.windowMs;
    const retryAfterSeconds = Math.max(1, Math.ceil((resetAt - now) / 1000));
    buckets.set(key, { timestamps: recent });
    return {
      allowed: false,
      limit: config.limit,
      remaining: 0,
      resetAt,
      retryAfterSeconds,
    };
  }

  recent.push(now);
  buckets.set(key, { timestamps: recent });
  const oldest = recent[0] ?? now;

  return {
    allowed: true,
    limit: config.limit,
    remaining: Math.max(0, config.limit - recent.length),
    resetAt: oldest + config.windowMs,
    retryAfterSeconds: 0,
  };
}

export function buildRateLimitHeaders(result: RateLimitResult): HeadersInit {
  const headers: Record<string, string> = {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(Math.ceil(result.resetAt / 1000)),
  };
  if (!result.allowed) {
    headers["Retry-After"] = String(result.retryAfterSeconds);
  }
  return headers;
}

export function rateLimitExceededResponse(result: RateLimitResult) {
  return NextResponse.json(
    {
      error: `Rate limit reached (${result.limit} requests per window). Please wait ${result.retryAfterSeconds}s and try again, or switch to Demo Preview to keep exploring without using AI quota.`,
      code: "RATE_LIMITED",
      retryAfterSeconds: result.retryAfterSeconds,
    },
    {
      status: 429,
      headers: {
        "Cache-Control": "no-store",
        ...buildRateLimitHeaders(result),
      },
    }
  );
}
