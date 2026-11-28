/**
 * In-memory sliding window rate limiter for Next.js route handlers and middleware.
 * Prevents brute force, credential stuffing, and API resource abuse.
 */

interface RateLimitRecord {
  timestamps: number[];
}

interface RateLimitConfig {
  intervalMs: number; // Window size in milliseconds
  maxRequests: number; // Max allowed requests per window
}

class InMemoryRateLimiter {
  private store: Map<string, RateLimitRecord> = new Map();
  private lastCleanup: number = Date.now();
  private readonly cleanupIntervalMs: number = 60 * 1000; // Run cleanup once every minute

  private cleanup(windowMs: number) {
    const now = Date.now();
    if (now - this.lastCleanup < this.cleanupIntervalMs) return;

    this.lastCleanup = now;
    const threshold = now - windowMs;

    this.store.forEach((record, key) => {
      const active = record.timestamps.filter((t) => t > threshold);
      if (active.length === 0) {
        this.store.delete(key);
      } else {
        record.timestamps = active;
      }
    });
  }

  public check(identifier: string, config: RateLimitConfig): {
    success: boolean;
    limit: number;
    remaining: number;
    reset: number;
  } {
    const now = Date.now();
    this.cleanup(config.intervalMs);

    const record = this.store.get(identifier) || { timestamps: [] };
    const windowStart = now - config.intervalMs;

    // Filter out timestamps outside the active sliding window
    const recentTimestamps = record.timestamps.filter((t) => t > windowStart);

    if (recentTimestamps.length >= config.maxRequests) {
      const oldest = recentTimestamps[0] || now;
      const reset = Math.ceil((oldest + config.intervalMs - now) / 1000);
      return {
        success: false,
        limit: config.maxRequests,
        remaining: 0,
        reset: Math.max(1, reset),
      };
    }

    recentTimestamps.push(now);
    this.store.set(identifier, { timestamps: recentTimestamps });

    return {
      success: true,
      limit: config.maxRequests,
      remaining: config.maxRequests - recentTimestamps.length,
      reset: Math.ceil(config.intervalMs / 1000),
    };
  }
}

export const rateLimiter = new InMemoryRateLimiter();

// Standard rate limit presets
export const RATE_LIMIT_PRESETS = {
  // Sensitive auth actions (login attempts, reset password): 5 requests per minute
  AUTH: { intervalMs: 60 * 1000, maxRequests: 5 },
  // Coupon verification: 10 requests per minute to prevent brute-forcing coupon codes
  COUPON: { intervalMs: 60 * 1000, maxRequests: 10 },
  // Order checkout creation: 10 requests per minute
  CHECKOUT: { intervalMs: 60 * 1000, maxRequests: 10 },
  // Trade execution / modifications: 60 requests per minute
  TRADING: { intervalMs: 60 * 1000, maxRequests: 60 },
  // Payout request submissions: 5 requests per 5 minutes
  PAYOUT: { intervalMs: 5 * 60 * 1000, maxRequests: 5 },
  // Admin actions: 30 requests per minute
  ADMIN: { intervalMs: 60 * 1000, maxRequests: 30 },
  // Public tick evaluation or background tasks: 30 requests per minute
  CRON_TICK: { intervalMs: 60 * 1000, maxRequests: 30 },
} as const;

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  const realIp = req.headers.get('x-real-ip');
  if (realIp) {
    return realIp.trim();
  }
  return '127.0.0.1';
}
