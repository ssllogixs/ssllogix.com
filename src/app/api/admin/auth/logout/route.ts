import { db } from "@/server/db";
import { ok, err } from "@/server/api";
import {
  clearAdminSessionCookie,
  getClientIp,
  hashIp,
  logAudit,
  requireAdminSession,
  verifySameOrigin,
} from "@/server/auth";
import { isDbUnavailable } from "@/server/catalog";
import { getMemoryDb } from "@/server/memory-store";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return err("FORBIDDEN_ORIGIN", "Foreign origin rejected", 403);
  }

  const admin = await requireAdminSession();
  const ipHash = hashIp(getClientIp(req));

  if (admin) {
    try {
      await db.admin.update({
        where: { id: 1 },
        data: { sessionVersion: { increment: 1 } },
      });
    } catch (e) {
      if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
        getMemoryDb().admin.sessionVersion += 1;
      }
    }
    await logAudit("LOGOUT", "Admin", "1", ipHash);
  }

  await clearAdminSessionCookie();
  return ok({ loggedOut: true });
}
