import { db } from "@/server/db";
import { ok, err, zodErr, parseJson, handlePrismaError } from "@/server/api";
import { ticketUpdateSchema } from "@/lib/schemas";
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
    const ticket = await db.ticket.findUnique({
      where: { id },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });
    if (!ticket) return err("NOT_FOUND", "Ticket not found", 404);
    const { accessHash: _hidden, ...safe } = ticket;
    void _hidden;
    return ok(safe);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const ticket = getMemoryDb().tickets.find((t) => t.id === id);
      if (!ticket) return err("NOT_FOUND", "Ticket not found", 404);
      const { accessHash: _hidden, ...safe } = ticket;
      void _hidden;
      return ok(safe);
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
  const parsed = ticketUpdateSchema.safeParse(body);
  if (!parsed.success) return zodErr(parsed.error);

  const { id } = await context.params;
  try {
    const updated = await db.ticket.update({
      where: { id },
      data: parsed.data,
      select: {
        id: true,
        code: true,
        name: true,
        email: true,
        subject: true,
        status: true,
        priority: true,
        updatedAt: true,
      },
    });
    await logAudit("UPDATE", "Ticket", id, hashIp(getClientIp(req)));
    return ok(updated);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const ticket = getMemoryDb().tickets.find((t) => t.id === id);
      if (!ticket) return err("NOT_FOUND", "Ticket not found", 404);
      if (parsed.data.status) ticket.status = parsed.data.status;
      if (parsed.data.priority) ticket.priority = parsed.data.priority;
      ticket.updatedAt = new Date();
      return ok(ticket);
    }
    return handlePrismaError(e);
  }
}
