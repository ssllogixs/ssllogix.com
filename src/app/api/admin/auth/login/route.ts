import { db } from "@/server/db";
import { ok, err, zodErr, parseJson } from "@/server/api";
import { adminLoginSchema } from "@/lib/schemas";
import {
  getClientIp,
  hashIp,
  logAudit,
  setAdminSessionCookie,
  signAdminToken,
  verifyPassword,
  verifySameOrigin,
} from "@/server/auth";
import {
  clearIpLoginFailures,
  isLoginLocked,
  recordFailedLogin,
} from "@/server/ratelimit";
import { isDbUnavailable } from "@/server/catalog";
import { getMemoryDb } from "@/server/memory-store";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return err("FORBIDDEN_ORIGIN", "Foreign origin rejected", 403);
  }

  const ipHash = hashIp(getClientIp(req));
  if (await isLoginLocked(ipHash)) {
    return err(
      "RATE_LIMITED",
      "Too many failed login attempts. Try again in 15 minutes.",
      429
    );
  }

  const body = await parseJson(req);
  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) return zodErr(parsed.error);

  try {
    const admin = await db.admin.findUnique({ where: { id: 1 } });
    if (!admin) {
      return err("ADMIN_NOT_INITIALIZED", "Admin credentials are not seeded.", 500);
    }

    const valid = await verifyPassword(admin.passwordHash, parsed.data.password);
    if (!valid) {
      const rl = await recordFailedLogin(ipHash);
      await logAudit("LOGIN_FAILED", "Admin", "1", ipHash);
      if (!rl.allowed) {
        return err("RATE_LIMITED", "Too many failed login attempts. Try again in 15 minutes.", 429);
      }
      return err("INVALID_CREDENTIALS", "Invalid password", 401);
    }

    await clearIpLoginFailures(ipHash);

    const updated = await db.admin.update({
      where: { id: 1 },
      data: { lastLoginAt: new Date() },
      select: { id: true, sessionVersion: true, lastLoginAt: true },
    });

    const token = await signAdminToken(updated.sessionVersion);
    await setAdminSessionCookie(token);
    await logAudit("LOGIN_SUCCESS", "Admin", "1", ipHash);

    return ok({
      authenticated: true,
      lastLoginAt: updated.lastLoginAt,
    });
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const mem = getMemoryDb().admin;
      if (parsed.data.password !== mem.plainPassword) {
        await logAudit("LOGIN_FAILED", "Admin", "1", ipHash);
        return err("INVALID_CREDENTIALS", "Invalid password", 401);
      }
      mem.lastLoginAt = new Date();
      const token = await signAdminToken(mem.sessionVersion);
      await setAdminSessionCookie(token);
      await logAudit("LOGIN_SUCCESS", "Admin", "1", ipHash);
      return ok({ authenticated: true, lastLoginAt: mem.lastLoginAt, mode: "dev-memory" });
    }
    return err("DB_UNAVAILABLE", "Database connection unavailable", 503);
  }
}
