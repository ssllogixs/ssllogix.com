import { db } from "@/server/db";
import { okList, err, parsePagination, handlePrismaError } from "@/server/api";
import { requireAdminSession } from "@/server/auth";
import { isDbUnavailable } from "@/server/catalog";
import { getMemoryDb } from "@/server/memory-store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  const { page, limit, skip, q } = parsePagination(req.url, 25);
  try {
    const where = q
      ? {
          OR: [
            { visitorId: { contains: q, mode: "insensitive" as const } },
            { leadEmail: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {};
    const [items, total] = await Promise.all([
      db.chatSession.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: {
          _count: { select: { messages: true } },
          messages: { orderBy: { createdAt: "desc" }, take: 1 },
        },
      }),
      db.chatSession.count({ where }),
    ]);
    return okList(items, page, limit, total);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const items = getMemoryDb().chats.map((c) => ({
        ...c,
        _count: { messages: c.messages.length },
      }));
      return okList(items.slice(skip, skip + limit), page, limit, items.length);
    }
    return handlePrismaError(e);
  }
}
