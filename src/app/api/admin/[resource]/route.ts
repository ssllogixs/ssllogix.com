import { z } from "zod";
import { ok, okList, err, zodErr, parseJson, parsePagination, handlePrismaError } from "@/server/api";
import { getClientIp, hashIp, logAudit, requireAdminSession, verifySameOrigin } from "@/server/auth";
import { getCrudResource } from "@/server/admin-crud";
import { publishStatusSchema } from "@/lib/schemas";
import { isDbUnavailable } from "@/server/catalog";
import { getMemoryDb, newMemId } from "@/server/memory-store";

export const dynamic = "force-dynamic";

function getMemList(resource: string) {
  const mem = getMemoryDb();
  if (resource === "monitors") return mem.monitors;
  if (!mem.cms[resource]) mem.cms[resource] = [];
  return mem.cms[resource];
}

export async function GET(
  req: Request,
  context: { params: Promise<{ resource: string }> }
) {
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  const { resource } = await context.params;
  const cfg = getCrudResource(resource);
  if (!cfg) return err("NOT_FOUND", `Unknown admin resource '${resource}'`, 404);

  const { page, limit, skip, q, status } = parsePagination(req.url, 50);

  try {
    const where: Record<string, unknown> = {};
    if (status && cfg.hasStatus) where.status = status;
    if (q && cfg.searchFields.length > 0) {
      where.OR = cfg.searchFields.map((field) => ({
        [field]: { contains: q, mode: "insensitive" },
      }));
    }

    const delegate = cfg.delegate();
    const [items, total] = await Promise.all([
      delegate.findMany({
        where,
        orderBy: cfg.defaultOrderBy,
        skip,
        take: limit,
        ...(cfg.includeOnGet ? { include: cfg.includeOnGet } : {}),
      }),
      delegate.count({ where }),
    ]);

    return okList(items, page, limit, total);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const ql = q.toLowerCase();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const list = getMemList(resource) as any[];
      const filtered = list.filter((item) => {
        if (status && cfg.hasStatus && item.status !== status) return false;
        if (ql && cfg.searchFields.length > 0) {
          return cfg.searchFields.some((f) => String(item[f] || "").toLowerCase().includes(ql));
        }
        return true;
      });
      return okList(filtered.slice(skip, skip + limit), page, limit, filtered.length);
    }
    return handlePrismaError(e);
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ resource: string }> }
) {
  if (!verifySameOrigin(req)) return err("FORBIDDEN_ORIGIN", "Foreign origin rejected", 403);
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  const { resource } = await context.params;
  const cfg = getCrudResource(resource);
  if (!cfg) return err("NOT_FOUND", `Unknown admin resource '${resource}'`, 404);

  const body = await parseJson(req);
  const parsed = cfg.createSchema.safeParse(body);
  if (!parsed.success) return zodErr(parsed.error);

  let data = parsed.data as Record<string, unknown>;
  try {
    if (cfg.beforeSave) data = await cfg.beforeSave(data);
    const created = await cfg.delegate().create({ data });
    await logAudit("CREATE", cfg.entityName, created.id, hashIp(getClientIp(req)));
    return ok(created, 201);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const now = new Date();
      const created = {
        id: newMemId(resource.slice(0, 3)),
        ...data,
        ...(resource === "monitors" ? { logs: [] } : {}),
        createdAt: now,
        updatedAt: now,
      };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (getMemList(resource) as any[]).unshift(created);
      await logAudit("CREATE", cfg.entityName, created.id, hashIp(getClientIp(req)));
      return ok(created, 201);
    }
    if (e instanceof Error && e.message.includes("private")) {
      return err("UNSAFE_URL", e.message, 400);
    }
    return handlePrismaError(e);
  }
}

const bulkActionSchema = z.union([
  z.object({
    reorder: z.array(z.object({ id: z.string().min(1), sortOrder: z.number().int() })).min(1),
  }),
  z.object({
    ids: z.array(z.string().min(1)).min(1),
    status: publishStatusSchema,
  }),
]);

export async function PATCH(
  req: Request,
  context: { params: Promise<{ resource: string }> }
) {
  if (!verifySameOrigin(req)) return err("FORBIDDEN_ORIGIN", "Foreign origin rejected", 403);
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  const { resource } = await context.params;
  const cfg = getCrudResource(resource);
  if (!cfg) return err("NOT_FOUND", `Unknown admin resource '${resource}'`, 404);

  const parsed = bulkActionSchema.safeParse(await parseJson(req));
  if (!parsed.success) return err("VALIDATION_ERROR", "Invalid bulk action", 400);

  try {
    const delegate = cfg.delegate();
    if ("reorder" in parsed.data) {
      if (!cfg.hasSortOrder) return err("BAD_REQUEST", "Resource is not orderable", 400);
      await Promise.all(
        parsed.data.reorder.map((item) =>
          delegate.update({ where: { id: item.id }, data: { sortOrder: item.sortOrder } })
        )
      );
      await logAudit("REORDER", cfg.entityName, null, hashIp(getClientIp(req)));
      return ok({ reordered: parsed.data.reorder.length });
    } else {
      if (!cfg.hasStatus) return err("BAD_REQUEST", "Resource has no status field", 400);
      const res = await delegate.updateMany({
        where: { id: { in: parsed.data.ids } },
        data: { status: parsed.data.status },
      });
      await logAudit("BULK_STATUS", cfg.entityName, parsed.data.ids.join(","), hashIp(getClientIp(req)));
      return ok({ updated: res.count });
    }
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const list = getMemList(resource) as any[];
      if ("reorder" in parsed.data) {
        const orderMap = new Map(parsed.data.reorder.map((r) => [r.id, r.sortOrder]));
        for (const item of list) {
          if (orderMap.has(item.id)) item.sortOrder = orderMap.get(item.id);
        }
        list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        return ok({ reordered: parsed.data.reorder.length });
      } else {
        let count = 0;
        for (const item of list) {
          if (parsed.data.ids.includes(item.id)) {
            item.status = parsed.data.status;
            count++;
          }
        }
        return ok({ updated: count });
      }
    }
    return handlePrismaError(e);
  }
}
