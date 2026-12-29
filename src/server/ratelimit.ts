import { db } from "./db";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
}

function isRateLimitDisabled(): boolean {
  // Never honor RATE_LIMIT_DISABLED in production
  if (process.env.NODE_ENV === "production") return false;
  return process.env.RATE_LIMIT_DISABLED === "true";
}

export async function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): Promise<RateLimitResult> {
  const now = new Date();
  const nextReset = new Date(now.getTime() + windowMs);

  if (isRateLimitDisabled()) {
    return { allowed: true, remaining: maxRequests, resetAt: nextReset };
  }

  try {
    const existing = await db.rateLimit.findUnique({ where: { key } });

    if (!existing || existing.resetAt <= now) {
      const upserted = await db.rateLimit.upsert({
        where: { key },
        update: { count: 1, resetAt: nextReset },
        create: { key, count: 1, resetAt: nextReset },
      });
      return {
        allowed: true,
        remaining: Math.max(0, maxRequests - upserted.count),
        resetAt: upserted.resetAt,
      };
    }

    if (existing.count >= maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        resetAt: existing.resetAt,
      };
    }

    const updated = await db.rateLimit.update({
      where: { key },
      data: { count: { increment: 1 } },
    });

    return {
      allowed: updated.count <= maxRequests,
      remaining: Math.max(0, maxRequests - updated.count),
      resetAt: updated.resetAt,
    };
  } catch {
    return { allowed: true, remaining: maxRequests, resetAt: nextReset };
  }
}

export async function recordFailedLogin(ipHash: string): Promise<RateLimitResult> {
  // 5 failed logins per IP in 15 minutes
  const ipResult = await checkRateLimit(`login:${ipHash}`, 5, 15 * 60 * 1000);
  // Global distributed guessing cap: 25 failed logins in 15 minutes
  const globalResult = await checkRateLimit("login:global", 25, 15 * 60 * 1000);
  return {
    allowed: ipResult.allowed && globalResult.allowed,
    remaining: Math.min(ipResult.remaining, globalResult.remaining),
    resetAt: ipResult.resetAt,
  };
}

export async function isLoginLocked(ipHash: string): Promise<boolean> {
  if (isRateLimitDisabled()) return false;
  const now = new Date();
  const [ipRec, globalRec] = await Promise.all([
    db.rateLimit.findUnique({ where: { key: `login:${ipHash}` } }),
    db.rateLimit.findUnique({ where: { key: "login:global" } }),
  ]);
  if (ipRec && ipRec.resetAt > now && ipRec.count >= 5) return true;
  if (globalRec && globalRec.resetAt > now && globalRec.count >= 25) return true;
  return false;
}

export async function clearIpLoginFailures(ipHash: string): Promise<void> {
  try {
    await db.rateLimit.deleteMany({ where: { key: `login:${ipHash}` } });
  } catch {
    // ignore
  }
}
