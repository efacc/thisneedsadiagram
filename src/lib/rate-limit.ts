/**
 * In-memory rate limiter + daily budget cap.
 *
 * Per-IP: max N requests per sliding window.
 * Global:  max M requests per calendar day (resets at midnight UTC).
 *
 * Good enough for a single-instance deployment (Vercel serverless will
 * share memory within a single lambda instance, which still catches
 * the most common abuse patterns). For heavier traffic, swap in Redis.
 */

// --- Config (override via env vars) ---
const PER_IP_MAX_REQUESTS = parseInt(process.env.RATE_LIMIT_PER_IP ?? "10", 10);
const PER_IP_WINDOW_MS = parseInt(process.env.RATE_LIMIT_WINDOW_MS ?? String(60 * 60 * 1000), 10); // 1 hour
const DAILY_GLOBAL_CAP = parseInt(process.env.DAILY_GLOBAL_CAP ?? "500", 10);

// --- Per-IP sliding window ---
interface IpRecord {
  timestamps: number[];
}

const ipMap = new Map<string, IpRecord>();

// Evict stale entries every 10 minutes so the map doesn't grow forever
setInterval(() => {
  const cutoff = Date.now() - PER_IP_WINDOW_MS;
  for (const [ip, record] of ipMap) {
    record.timestamps = record.timestamps.filter((t) => t > cutoff);
    if (record.timestamps.length === 0) ipMap.delete(ip);
  }
}, 10 * 60 * 1000);

// --- Global daily counter ---
let dailyCount = 0;
let dailyResetDate = todayUTC();

function todayUTC(): string {
  return new Date().toISOString().slice(0, 10);
}

function resetDailyIfNeeded() {
  const today = todayUTC();
  if (today !== dailyResetDate) {
    dailyCount = 0;
    dailyResetDate = today;
  }
}

// --- Public API ---

export interface RateLimitResult {
  allowed: boolean;
  /** Human-friendly reason when blocked */
  reason?: string;
  /** Seconds until the client can retry (for Retry-After header) */
  retryAfterSeconds?: number;
  /** How many per-IP requests remain in the current window */
  remaining: number;
}

export function checkRateLimit(ip: string): RateLimitResult {
  const now = Date.now();

  // 1. Daily global cap
  resetDailyIfNeeded();
  if (dailyCount >= DAILY_GLOBAL_CAP) {
    return {
      allowed: false,
      reason:
        "The diagram machine has hit its daily limit. Even it needs to rest after converting that many memos. Try again tomorrow.",
      retryAfterSeconds: secondsUntilMidnightUTC(),
      remaining: 0,
    };
  }

  // 2. Per-IP throttle
  const cutoff = now - PER_IP_WINDOW_MS;
  let record = ipMap.get(ip);
  if (!record) {
    record = { timestamps: [] };
    ipMap.set(ip, record);
  }
  // Drop expired timestamps
  record.timestamps = record.timestamps.filter((t) => t > cutoff);

  if (record.timestamps.length >= PER_IP_MAX_REQUESTS) {
    const oldestInWindow = record.timestamps[0];
    const retryAfterSeconds = Math.ceil(
      (oldestInWindow + PER_IP_WINDOW_MS - now) / 1000
    );
    return {
      allowed: false,
      reason: `Slow down — ${PER_IP_MAX_REQUESTS} diagrams per hour ought to be enough for anyone. You can try again in ${retryAfterSeconds} seconds.`,
      retryAfterSeconds,
      remaining: 0,
    };
  }

  // 3. All good — record this request
  record.timestamps.push(now);
  dailyCount++;

  return {
    allowed: true,
    remaining: PER_IP_MAX_REQUESTS - record.timestamps.length,
  };
}

function secondsUntilMidnightUTC(): number {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setUTCDate(midnight.getUTCDate() + 1);
  midnight.setUTCHours(0, 0, 0, 0);
  return Math.ceil((midnight.getTime() - now.getTime()) / 1000);
}
