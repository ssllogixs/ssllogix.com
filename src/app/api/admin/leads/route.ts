import { db } from "@/server/db";
import { ok, okList, err, parseJson, parsePagination, handlePrismaError } from "@/server/api";
import { getClientIp, hashIp, logAudit, requireAdminSession, verifySameOrigin } from "@/server/auth";
import type { LeadStatus, LeadType } from "@/generated/prisma/client";
import { z } from "zod";
import { leadStatusSchema } from "@/lib/schemas";
import { isDbUnavailable } from "@/server/catalog";
import { getMemoryDb } from "@/server/memory-store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  const { page, limit, skip, q, status, type } = parsePagination(req.url, 25);

  try {
    const where = {
      ...(status ? { status: status as LeadStatus } : {}),
      ...(type ? { type: type as LeadType } : {}),
      ...(q
        ? {
            OR: [
              { fullName: { contains: q, mode: "insensitive" as const } },
              { email: { contains: q, mode: "insensitive" as const } },
              { company: { contains: q, mode: "insensitive" as const } },
              { message: { contains: q, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      db.lead.findMany({ where, orderBy: { createdAt: "desc" }, skip, take: limit }),
      db.lead.count({ where }),
    ]);

    return okList(items, page, limit, total);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const ql = q.toLowerCase();
      const filtered = getMemoryDb().leads.filter((l) => {
        if (status && l.status !== status) return false;
        if (type && l.type !== type) return false;
        if (ql && !`${l.fullName} ${l.email} ${l.company || ""} ${l.message || ""}`.toLowerCase().includes(ql)) return false;
        return true;
      });
      return okList(filtered.slice(skip, skip + limit), page, limit, filtered.length);
    }
    return handlePrismaError(e);
  }
}

const bulkPatchSchema = z.object({
  ids: z.array(z.string().min(1)).min(1),
  status: leadStatusSchema,
});

export async function PATCH(req: Request) {
  if (!verifySameOrigin(req)) return err("FORBIDDEN_ORIGIN", "Foreign origin rejected", 403);
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  const parsed = bulkPatchSchema.safeParse(await parseJson(req));
  if (!parsed.success) return err("VALIDATION_ERROR", "Invalid bulk update payload", 400);

  try {
    const res = await db.lead.updateMany({
      where: { id: { in: parsed.data.ids } },
      data: { status: parsed.data.status },
    });
    await logAudit("BULK_UPDATE", "Lead", parsed.data.ids.join(","), hashIp(getClientIp(req)));
    return ok({ updated: res.count });
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      let count = 0;
      for (const l of getMemoryDb().leads) {
        if (parsed.data.ids.includes(l.id)) {
          l.status = parsed.data.status;
          l.updatedAt = new Date();
          count++;
        }
      }
      return ok({ updated: count });
    }
    return handlePrismaError(e);
  }
}
