import { db } from "@/server/db";
import { ok, err, zodErr, parseJson } from "@/server/api";
import { adminChangePasswordSchema } from "@/lib/schemas";
import {
  getClientIp,
  hashIp,
  hashPassword,
  logAudit,
  requireAdminSession,
  setAdminSessionCookie,
  signAdminToken,
  verifyPassword,
  verifySameOrigin,
} from "@/server/auth";
import { isDbUnavailable } from "@/server/catalog";
import { getMemoryDb } from "@/server/memory-store";

export async function PATCH(req: Request) {
  if (!verifySameOrigin(req)) {
    return err("FORBIDDEN_ORIGIN", "Foreign origin rejected", 403);
  }

  const session = await requireAdminSession();
  if (!session) {
    return err("UNAUTHORIZED", "Admin session required", 401);
  }

  const body = await parseJson(req);
  const parsed = adminChangePasswordSchema.safeParse(body);
  if (!parsed.success) return zodErr(parsed.error);

  try {
    const admin = await db.admin.findUnique({ where: { id: 1 } });
    if (!admin) return err("NOT_FOUND", "Admin record not found", 404);

    const valid = await verifyPassword(admin.passwordHash, parsed.data.currentPassword);
    if (!valid) {
      return err("INVALID_CREDENTIALS", "Current password is incorrect", 401);
    }

    const nextHash = await hashPassword(parsed.data.newPassword);
    const updated = await db.admin.update({
      where: { id: 1 },
      data: {
        passwordHash: nextHash,
        sessionVersion: { increment: 1 },
      },
      select: { sessionVersion: true, updatedAt: true },
    });

    const nextToken = await signAdminToken(updated.sessionVersion);
    await setAdminSessionCookie(nextToken);
    await logAudit("PASSWORD_CHANGED", "Admin", "1", hashIp(getClientIp(req)));

    return ok({
      passwordUpdated: true,
      sessionVersion: updated.sessionVersion,
    });
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const mem = getMemoryDb().admin;
      if (parsed.data.currentPassword !== mem.plainPassword) {
        return err("INVALID_CREDENTIALS", "Current password is incorrect", 401);
      }
      mem.plainPassword = parsed.data.newPassword;
      mem.sessionVersion += 1;
      const nextToken = await signAdminToken(mem.sessionVersion);
      await setAdminSessionCookie(nextToken);
      await logAudit("PASSWORD_CHANGED", "Admin", "1", hashIp(getClientIp(req)));
      return ok({ passwordUpdated: true, sessionVersion: mem.sessionVersion });
    }
    return err("DB_UNAVAILABLE", "Database unavailable", 503);
  }
}
