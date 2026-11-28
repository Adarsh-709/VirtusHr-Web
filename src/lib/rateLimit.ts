import { headers } from "next/headers";

export interface RateLimitOptions {
  /** Maximum number of allowed requests within `windowMs`. */
  limit: number;
  /** Sliding time window duration in milliseconds. */
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const MAX_TRACKED_KEYS = 5000;

type RateLimitStore = Map<string, number[]>;

const globalForRateLimit = globalThis as typeof globalThis & {
  __virtusRateLimitStore?: RateLimitStore;
};

function getRateLimitStore(): RateLimitStore {
  if (!globalForRateLimit.__virtusRateLimitStore) {
    globalForRateLimit.__virtusRateLimitStore = new Map<string, number[]>();
  }
  return globalForRateLimit.__virtusRateLimitStore;
}

function pruneExpiredKeys(
  store: RateLimitStore,
  cutoffMs: number
): void {
  for (const [entryKey, timestamps] of store.entries()) {
    const active = timestamps.filter((ts) => ts > cutoffMs);
    if (active.length === 0) {
      store.delete(entryKey);
    } else if (active.length !== timestamps.length) {
      store.set(entryKey, active);
    }
  }
}

function normalizeIp(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const first = raw.split(",")[0]?.trim();
  if (!first) return null;
  return first.startsWith("::ffff:") ? first.slice(7) : first;
}

/**
 * Extracts the client IP address from Next.js request headers.
 * Falls back to `"unknown"` if proxy headers are absent or called outside a request.
 */
export async function getClientIp(): Promise<string> {
  try {
    const headerList = await headers();
    const candidates = [
      headerList.get("x-forwarded-for"),
      headerList.get("x-real-ip"),
      headerList.get("cf-connecting-ip"),
      headerList.get("x-vercel-forwarded-for"),
    ];

    for (const candidate of candidates) {
      const normalized = normalizeIp(candidate);
      if (normalized) return normalized;
    }

    return "unknown";
  } catch {
    return "unknown";
  }
}

/**
 * Evaluates a sliding-window rate limit for the given key.
 * Stores per-key request timestamps in a process-level singleton map.
 */
export function checkRateLimit(
  key: string,
  options: RateLimitOptions
): RateLimitResult {
  const { limit, windowMs } = options;
  const now = Date.now();
  const windowStart = now - windowMs;
  const store = getRateLimitStore();

  if (store.size >= MAX_TRACKED_KEYS) {
    pruneExpiredKeys(store, windowStart);
    if (store.size >= MAX_TRACKED_KEYS) {
      const oldestKey = store.keys().next().value;
      if (oldestKey !== undefined) {
        store.delete(oldestKey);
      }
    }
  }

  const existing = store.get(key) ?? [];
  const activeTimestamps = existing.filter((ts) => ts > windowStart);

  if (activeTimestamps.length >= limit) {
    store.set(key, activeTimestamps);
    const oldestInWindow = activeTimestamps[0] ?? now;
    const retryAfterMs = Math.max(1000, oldestInWindow + windowMs - now);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
    };
  }

  activeTimestamps.push(now);
  store.set(key, activeTimestamps);

  return {
    allowed: true,
    remaining: Math.max(0, limit - activeTimestamps.length),
    retryAfterSeconds: 0,
  };
}
