import { db } from "@/server/db";
import { okList, err, parsePagination, handlePrismaError } from "@/server/api";
import { requireAdminSession } from "@/server/auth";
import type { TicketStatus } from "@/generated/prisma/client";
import { isDbUnavailable } from "@/server/catalog";
import { getMemoryDb } from "@/server/memory-store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  const { page, limit, skip, q, status } = parsePagination(req.url, 25);

  try {
    const where = {
      ...(status ? { status: status as TicketStatus } : {}),
      ...(q
        ? {
            OR: [
              { code: { contains: q, mode: "insensitive" as const } },
              { subject: { contains: q, mode: "insensitive" as const } },
              { name: { contains: q, mode: "insensitive" as const } },
              { email: { contains: q, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      db.ticket.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        skip,
        take: limit,
        select: {
          id: true,
          code: true,
          name: true,
          email: true,
          subject: true,
          status: true,
          priority: true,
          createdAt: true,
          updatedAt: true,
          _count: { select: { messages: true } },
        },
      }),
      db.ticket.count({ where }),
    ]);

    return okList(items, page, limit, total);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const items = getMemoryDb().tickets.map((t) => ({
        id: t.id,
        code: t.code,
        name: t.name,
        email: t.email,
        subject: t.subject,
        status: t.status,
        priority: t.priority,
        createdAt: t.createdAt,
        updatedAt: t.updatedAt,
        _count: { messages: t.messages.length },
      }));
      return okList(items.slice(skip, skip + limit), page, limit, items.length);
    }
    return handlePrismaError(e);
  }
}
