import { ok, err, zodErr, parseJson, handlePrismaError } from "@/server/api";
import { getClientIp, hashIp, logAudit, requireAdminSession, verifySameOrigin } from "@/server/auth";
import { getCrudResource } from "@/server/admin-crud";
import { isDbUnavailable } from "@/server/catalog";
import { getMemoryDb } from "@/server/memory-store";

export const dynamic = "force-dynamic";

function getMemList(resource: string) {
  const mem = getMemoryDb();
  if (resource === "monitors") return mem.monitors;
  if (!mem.cms[resource]) mem.cms[resource] = [];
  return mem.cms[resource];
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ resource: string; id: string }> }
) {
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  const { resource, id } = await context.params;
  const cfg = getCrudResource(resource);
  if (!cfg) return err("NOT_FOUND", `Unknown admin resource '${resource}'`, 404);

  try {
    const item = await cfg.delegate().findUnique({
      where: { id },
      ...(cfg.includeOnGet ? { include: cfg.includeOnGet } : {}),
    });
    if (!item) return err("NOT_FOUND", `${cfg.entityName} not found`, 404);
    return ok(item);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const item = (getMemList(resource) as any[]).find((x) => x.id === id);
      if (!item) return err("NOT_FOUND", `${cfg.entityName} not found`, 404);
      return ok(item);
    }
    return handlePrismaError(e);
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ resource: string; id: string }> }
) {
  if (!verifySameOrigin(req)) return err("FORBIDDEN_ORIGIN", "Foreign origin rejected", 403);
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  const { resource, id } = await context.params;
  const cfg = getCrudResource(resource);
  if (!cfg) return err("NOT_FOUND", `Unknown admin resource '${resource}'`, 404);

  const body = await parseJson(req);
  const parsed = cfg.createSchema.partial().safeParse(body);
  if (!parsed.success) return zodErr(parsed.error);

  let data = parsed.data as Record<string, unknown>;
  try {
    if (cfg.beforeSave) data = await cfg.beforeSave(data);
    const updated = await cfg.delegate().update({ where: { id }, data });
    await logAudit("UPDATE", cfg.entityName, id, hashIp(getClientIp(req)));
    return ok(updated);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const list = getMemList(resource) as any[];
      const item = list.find((x) => x.id === id);
      if (!item) return err("NOT_FOUND", `${cfg.entityName} not found`, 404);
      Object.assign(item, data, { updatedAt: new Date() });
      await logAudit("UPDATE", cfg.entityName, id, hashIp(getClientIp(req)));
      return ok(item);
    }
    if (e instanceof Error && e.message.includes("private")) {
      return err("UNSAFE_URL", e.message, 400);
    }
    return handlePrismaError(e);
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ resource: string; id: string }> }
) {
  if (!verifySameOrigin(req)) return err("FORBIDDEN_ORIGIN", "Foreign origin rejected", 403);
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  const { resource, id } = await context.params;
  const cfg = getCrudResource(resource);
  if (!cfg) return err("NOT_FOUND", `Unknown admin resource '${resource}'`, 404);

  try {
    await cfg.delegate().delete({ where: { id } });
    await logAudit("DELETE", cfg.entityName, id, hashIp(getClientIp(req)));
    return ok({ deleted: true, id });
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const mem = getMemoryDb();
      if (resource === "monitors") {
        mem.monitors = mem.monitors.filter((m) => m.id !== id);
      } else {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        mem.cms[resource] = (mem.cms[resource] || []).filter((x: any) => x.id !== id);
      }
      await logAudit("DELETE", cfg.entityName, id, hashIp(getClientIp(req)));
      return ok({ deleted: true, id });
    }
    return handlePrismaError(e);
  }
}
