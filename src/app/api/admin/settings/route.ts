import { db } from "@/server/db";
import { ok, err, handlePrismaError } from "@/server/api";
import { requireAdminSession } from "@/server/auth";
import { isDbUnavailable } from "@/server/catalog";
import { getMemoryDb } from "@/server/memory-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  try {
    const rows = await db.setting.findMany({ orderBy: { key: "asc" } });
    const record: Record<string, unknown> = {};
    for (const r of rows) record[r.key] = r.value;
    return ok(record);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      return ok(getMemoryDb().settings);
    }
    return handlePrismaError(e);
  }
}
