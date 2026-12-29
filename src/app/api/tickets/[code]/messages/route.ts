import { db } from "@/server/db";
import { ok, err, zodErr, parseJson, handlePrismaError } from "@/server/api";
import { ticketMessageSchema } from "@/lib/schemas";
import {
  getClientIp,
  hashIp,
  hashSecretToken,
  timingSafeEqualHex,
  verifySameOrigin,
} from "@/server/auth";
import { checkRateLimit } from "@/server/ratelimit";
import { isDbUnavailable } from "@/server/catalog";
import { getMemoryDb, newMemId } from "@/server/memory-store";

function extractTicketToken(req: Request): string | null {
  const headerToken = req.headers.get("x-ticket-token");
  if (headerToken) return headerToken.trim();
  const auth = req.headers.get("authorization");
  if (auth?.startsWith("Bearer ")) return auth.slice(7).trim();
  const url = new URL(req.url);
  const queryToken = url.searchParams.get("token");
  return queryToken ? queryToken.trim() : null;
}

export async function POST(
  req: Request,
  context: { params: Promise<{ code: string }> }
) {
  if (!verifySameOrigin(req)) return err("FORBIDDEN_ORIGIN", "Foreign origin rejected", 403);

  const ip = getClientIp(req);
  const rl = await checkRateLimit(`ticket-msg:${hashIp(ip)}`, 30, 60 * 60 * 1000);
  if (!rl.allowed) return err("RATE_LIMITED", "Rate limit exceeded", 429);

  const { code } = await context.params;
  const token = extractTicketToken(req);
  if (!token) return err("UNAUTHORIZED", "Ticket secret token is required", 401);

  const body = await parseJson(req);
  const parsed = ticketMessageSchema.safeParse(body);
  if (!parsed.success) return zodErr(parsed.error);

  const providedHash = hashSecretToken(token);

  try {
    const ticket = await db.ticket.findUnique({ where: { code } });
    if (!ticket) return err("NOT_FOUND", "Ticket not found", 404);
    if (!timingSafeEqualHex(ticket.accessHash, providedHash)) {
      return err("FORBIDDEN", "Invalid ticket access token", 403);
    }

    const message = await db.ticketMessage.create({
      data: { ticketId: ticket.id, sender: "VISITOR", body: parsed.data.body },
    });
    if (ticket.status === "WAITING_CLIENT" || ticket.status === "RESOLVED") {
      await db.ticket.update({ where: { id: ticket.id }, data: { status: "OPEN" } });
    }
    return ok(message, 201);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const ticket = getMemoryDb().tickets.find((t) => t.code === code);
      if (!ticket) return err("NOT_FOUND", "Ticket not found", 404);
      if (!timingSafeEqualHex(ticket.accessHash, providedHash)) {
        return err("FORBIDDEN", "Invalid ticket access token", 403);
      }
      const msg = {
        id: newMemId("tmsg"),
        ticketId: ticket.id,
        sender: "VISITOR",
        body: parsed.data.body,
        createdAt: new Date(),
      };
      ticket.messages.push(msg);
      ticket.updatedAt = new Date();
      return ok(msg, 201);
    }
    return handlePrismaError(e);
  }
}
