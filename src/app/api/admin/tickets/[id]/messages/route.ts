import { db } from "@/server/db";
import { ok, err, zodErr, parseJson, handlePrismaError } from "@/server/api";
import { ticketMessageSchema } from "@/lib/schemas";
import { getClientIp, hashIp, logAudit, requireAdminSession, verifySameOrigin } from "@/server/auth";
import { isDbUnavailable } from "@/server/catalog";
import { getMemoryDb, newMemId } from "@/server/memory-store";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return err("FORBIDDEN_ORIGIN", "Foreign origin rejected", 403);
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  const body = await parseJson(req);
  const parsed = ticketMessageSchema.safeParse(body);
  if (!parsed.success) return zodErr(parsed.error);

  const { id } = await context.params;
  try {
    const ticket = await db.ticket.findUnique({ where: { id } });
    if (!ticket) return err("NOT_FOUND", "Ticket not found", 404);

    const msg = await db.ticketMessage.create({
      data: { ticketId: ticket.id, sender: "ADMIN", body: parsed.data.body },
    });
    await db.ticket.update({ where: { id: ticket.id }, data: { status: "WAITING_CLIENT" } });
    await logAudit("REPLY", "Ticket", ticket.id, hashIp(getClientIp(req)));
    return ok(msg, 201);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const ticket = getMemoryDb().tickets.find((t) => t.id === id);
      if (!ticket) return err("NOT_FOUND", "Ticket not found", 404);
      const msg = {
        id: newMemId("tmsg"),
        ticketId: ticket.id,
        sender: "ADMIN",
        body: parsed.data.body,
        createdAt: new Date(),
      };
      ticket.messages.push(msg);
      ticket.status = "WAITING_CLIENT";
      ticket.updatedAt = new Date();
      return ok(msg, 201);
    }
    return handlePrismaError(e);
  }
}
