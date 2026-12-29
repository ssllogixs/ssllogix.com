import { db } from "@/server/db";
import { ok, err, zodErr, parseJson, handlePrismaError } from "@/server/api";
import { leadUpdateSchema } from "@/lib/schemas";
import { getClientIp, hashIp, logAudit, requireAdminSession, verifySameOrigin } from "@/server/auth";
import { isDbUnavailable } from "@/server/catalog";
import { getMemoryDb } from "@/server/memory-store";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  const { id } = await context.params;
  try {
    const lead = await db.lead.findUnique({ where: { id } });
    if (!lead) return err("NOT_FOUND", "Lead not found", 404);
    return ok(lead);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const lead = getMemoryDb().leads.find((l) => l.id === id);
      if (!lead) return err("NOT_FOUND", "Lead not found", 404);
      return ok(lead);
    }
    return handlePrismaError(e);
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return err("FORBIDDEN_ORIGIN", "Foreign origin rejected", 403);
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  const body = await parseJson(req);
  const parsed = leadUpdateSchema.safeParse(body);
  if (!parsed.success) return zodErr(parsed.error);

  const { id } = await context.params;
  try {
    const updated = await db.lead.update({ where: { id }, data: parsed.data });
    await logAudit("UPDATE", "Lead", id, hashIp(getClientIp(req)));
    return ok(updated);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const lead = getMemoryDb().leads.find((l) => l.id === id);
      if (!lead) return err("NOT_FOUND", "Lead not found", 404);
      if (parsed.data.status) lead.status = parsed.data.status;
      if (parsed.data.adminNote !== undefined) lead.adminNote = parsed.data.adminNote;
      lead.updatedAt = new Date();
      return ok(lead);
    }
    return handlePrismaError(e);
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return err("FORBIDDEN_ORIGIN", "Foreign origin rejected", 403);
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  const { id } = await context.params;
  try {
    await db.lead.delete({ where: { id } });
    await logAudit("DELETE", "Lead", id, hashIp(getClientIp(req)));
    return ok({ deleted: true, id });
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const mem = getMemoryDb();
      mem.leads = mem.leads.filter((l) => l.id !== id);
      return ok({ deleted: true, id });
    }
    return handlePrismaError(e);
  }
}
