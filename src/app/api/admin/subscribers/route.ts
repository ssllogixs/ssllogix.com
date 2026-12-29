import { db } from "@/server/db";
import { okList, err, parsePagination, handlePrismaError } from "@/server/api";
import { requireAdminSession } from "@/server/auth";
import { isDbUnavailable } from "@/server/catalog";
import { getMemoryDb } from "@/server/memory-store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  const { page, limit, skip, q } = parsePagination(req.url, 30);
  try {
    const where = q ? { email: { contains: q, mode: "insensitive" as const } } : {};
    const [items, total] = await Promise.all([
      db.subscriber.findMany({ where, orderBy: { createdAt: "desc" }, skip, take: limit }),
      db.subscriber.count({ where }),
    ]);
    return okList(items, page, limit, total);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const ql = q.toLowerCase();
      const filtered = getMemoryDb().subscribers.filter((s) => !ql || s.email.toLowerCase().includes(ql));
      return okList(filtered.slice(skip, skip + limit), page, limit, filtered.length);
    }
    return handlePrismaError(e);
  }
}
