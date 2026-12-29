import { db } from "@/server/db";
import { okList, err, parsePagination, handlePrismaError } from "@/server/api";
import { requireAdminSession } from "@/server/auth";
import { isDbUnavailable } from "@/server/catalog";
import { getMemoryDb } from "@/server/memory-store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  const { page, limit, skip, q } = parsePagination(req.url, 50);
  try {
    const where = q
      ? {
          OR: [
            { action: { contains: q, mode: "insensitive" as const } },
            { entity: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {};
    const [items, total] = await Promise.all([
      db.auditLog.findMany({ where, orderBy: { createdAt: "desc" }, skip, take: limit }),
      db.auditLog.count({ where }),
    ]);
    return okList(items, page, limit, total);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const items = getMemoryDb().auditLogs;
      return okList(items.slice(skip, skip + limit), page, limit, items.length);
    }
    return handlePrismaError(e);
  }
}
