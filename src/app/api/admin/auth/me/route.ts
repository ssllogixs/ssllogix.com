import { ok, err } from "@/server/api";
import { requireAdminSession } from "@/server/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) {
    return err("UNAUTHORIZED", "Admin session required", 401);
  }
  return ok({
    authenticated: true,
    sessionVersion: admin.sessionVersion,
    lastLoginAt: admin.lastLoginAt,
  });
}
