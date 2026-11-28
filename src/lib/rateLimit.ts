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

interface ParsedIp {
  ip: string;
  isPrivateOrReserved: boolean;
}

function stripPortAndZone(rawToken: string): string | null {
  let token = rawToken.trim();
  if (!token) return null;

  if (
    (token.startsWith('"') && token.endsWith('"')) ||
    (token.startsWith("'") && token.endsWith("'"))
  ) {
    token = token.slice(1, -1).trim();
  }

  if (!token || token.toLowerCase() === "unknown" || token.startsWith("_")) {
    return null;
  }

  const bracketMatch = /^\[([^\]]+)\](?::\d+)?$/.exec(token);
  if (bracketMatch) {
    token = bracketMatch[1];
  } else if (token.includes(".")) {
    const colonIdx = token.lastIndexOf(":");
    const firstColonIdx = token.indexOf(":");
    if (colonIdx !== -1 && colonIdx === firstColonIdx) {
      const maybePort = token.slice(colonIdx + 1);
      if (/^\d{1,5}$/.test(maybePort)) {
        token = token.slice(0, colonIdx);
      }
    }
  }

  const zoneIdx = token.indexOf("%");
  if (zoneIdx !== -1) {
    token = token.slice(0, zoneIdx);
  }

  return token ? token.toLowerCase() : null;
}

function parseIpv4Octets(ip: string): [number, number, number, number] | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;

  const octets: number[] = [];
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    if (part.length > 1 && part.startsWith("0")) return null;
    const value = Number(part);
    if (value < 0 || value > 255) return null;
    octets.push(value);
  }

  return [octets[0], octets[1], octets[2], octets[3]];
}

function isPrivateOrReservedIpv4([a, b]: [number, number, number, number]): boolean {
  if (a === 0) return true; // 0.0.0.0/8 (unspecified / current network)
  if (a === 10) return true; // 10.0.0.0/8 (RFC 1918)
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 (CGNAT)
  if (a === 127) return true; // 127.0.0.0/8 (loopback)
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 (link-local)
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12 (RFC 1918)
  if (a === 192 && b === 168) return true; // 192.168.0.0/16 (RFC 1918)
  if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15 (benchmarking)
  if (a >= 224) return true; // 224.0.0.0/4 multicast + 240.0.0.0/4 reserved/broadcast
  return false;
}

function parseIpv6Hextets(ip: string): number[] | null {
  if (!ip.includes(":")) return null;

  let working = ip;
  let embeddedIpv4: [number, number, number, number] | null = null;
  const lastColon = working.lastIndexOf(":");
  const tail = working.slice(lastColon + 1);
  if (tail.includes(".")) {
    embeddedIpv4 = parseIpv4Octets(tail);
    if (!embeddedIpv4) return null;
    working = `${working.slice(0, lastColon + 1)}0:0`;
  }

  const doubleColonParts = working.split("::");
  if (doubleColonParts.length > 2) return null;

  const parseGroups = (segment: string): number[] | null => {
    if (!segment) return [];
    const groups = segment.split(":");
    const parsed: number[] = [];
    for (const g of groups) {
      if (!/^[0-9a-f]{1,4}$/i.test(g)) return null;
      parsed.push(parseInt(g, 16));
    }
    return parsed;
  };

  let hextets: number[];
  if (doubleColonParts.length === 2) {
    const left = parseGroups(doubleColonParts[0]);
    const right = parseGroups(doubleColonParts[1]);
    if (!left || !right) return null;
    const missing = 8 - (left.length + right.length);
    if (missing < 1) return null;
    hextets = [...left, ...new Array<number>(missing).fill(0), ...right];
  } else {
    const groups = parseGroups(working);
    if (!groups || groups.length !== 8) return null;
    hextets = groups;
  }

  if (embeddedIpv4) {
    hextets[6] = (embeddedIpv4[0] << 8) | embeddedIpv4[1];
    hextets[7] = (embeddedIpv4[2] << 8) | embeddedIpv4[3];
  }

  return hextets;
}

function isPrivateOrReservedIpv6(hextets: number[]): boolean {
  const isAllZeroPrefix =
    hextets[0] === 0 &&
    hextets[1] === 0 &&
    hextets[2] === 0 &&
    hextets[3] === 0 &&
    hextets[4] === 0;

  // Unspecified (::) and loopback (::1)
  if (
    isAllZeroPrefix &&
    hextets[5] === 0 &&
    hextets[6] === 0 &&
    (hextets[7] === 0 || hextets[7] === 1)
  ) {
    return true;
  }

  // IPv4-mapped (::ffff:0:0/96) or IPv4-compatible (::/96)
  if (isAllZeroPrefix && (hextets[5] === 0xffff || hextets[5] === 0)) {
    const ipv4: [number, number, number, number] = [
      (hextets[6] >> 8) & 0xff,
      hextets[6] & 0xff,
      (hextets[7] >> 8) & 0xff,
      hextets[7] & 0xff,
    ];
    return isPrivateOrReservedIpv4(ipv4);
  }

  if ((hextets[0] & 0xfe00) === 0xfc00) return true; // fc00::/7 (unique local)
  if ((hextets[0] & 0xffc0) === 0xfe80) return true; // fe80::/10 (link-local)
  if ((hextets[0] & 0xffc0) === 0xfec0) return true; // fec0::/10 (deprecated site-local)
  if ((hextets[0] & 0xff00) === 0xff00) return true; // ff00::/8 (multicast)
  if (
    hextets[0] === 0x0100 &&
    hextets[1] === 0 &&
    hextets[2] === 0 &&
    hextets[3] === 0
  ) {
    return true; // 100::/64 (discard-only)
  }

  return false;
}

function parseCandidateIp(raw: string | null | undefined): ParsedIp | null {
  if (!raw) return null;
  const cleaned = stripPortAndZone(raw);
  if (!cleaned) return null;

  const unwrapped = cleaned.startsWith("::ffff:")
    ? cleaned.slice(7)
    : cleaned;

  const ipv4 = parseIpv4Octets(unwrapped);
  if (ipv4) {
    return {
      ip: unwrapped,
      isPrivateOrReserved: isPrivateOrReservedIpv4(ipv4),
    };
  }

  const ipv6 = parseIpv6Hextets(cleaned);
  if (ipv6) {
    return {
      ip: cleaned,
      isPrivateOrReserved: isPrivateOrReservedIpv6(ipv6),
    };
  }

  return null;
}

function extractTrustedHeaderIp(raw: string | null): string | null {
  if (!raw) return null;
  const parts = raw.split(",");
  for (let i = parts.length - 1; i >= 0; i--) {
    const parsed = parseCandidateIp(parts[i]);
    if (parsed) return parsed.ip;
  }
  return null;
}

function extractRightmostPublicForwardedIp(raw: string | null): string | null {
  if (!raw) return null;
  const parts = raw.split(",");
  for (let i = parts.length - 1; i >= 0; i--) {
    const parsed = parseCandidateIp(parts[i]);
    if (parsed && !parsed.isPrivateOrReserved) {
      return parsed.ip;
    }
  }
  return null;
}

/**
 * Extracts the client IP address from Next.js request headers, preferring
 * platform-trusted single-hop headers before falling back to the rightmost
 * non-private/non-reserved entry in `x-forwarded-for`.
 * Falls back to `"unknown"` if proxy headers are absent or called outside a request.
 */
export async function getClientIp(): Promise<string> {
  try {
    const headerList = await headers();
    const trustedHeaders = [
      "x-vercel-forwarded-for",
      "cf-connecting-ip",
      "x-real-ip",
    ];

    for (const headerName of trustedHeaders) {
      const trustedIp = extractTrustedHeaderIp(headerList.get(headerName));
      if (trustedIp) return trustedIp;
    }

    const forwardedIp = extractRightmostPublicForwardedIp(
      headerList.get("x-forwarded-for")
    );
    if (forwardedIp) return forwardedIp;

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
