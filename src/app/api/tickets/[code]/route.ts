import { db } from "@/server/db";
import { ok, err, handlePrismaError } from "@/server/api";
import { hashSecretToken, timingSafeEqualHex } from "@/server/auth";
import { isDbUnavailable } from "@/server/catalog";
import { getMemoryDb } from "@/server/memory-store";

export const dynamic = "force-dynamic";

function extractTicketToken(req: Request): string | null {
  const headerToken = req.headers.get("x-ticket-token");
  if (headerToken) return headerToken.trim();
  const auth = req.headers.get("authorization");
  if (auth?.startsWith("Bearer ")) return auth.slice(7).trim();
  const url = new URL(req.url);
  const queryToken = url.searchParams.get("token");
  return queryToken ? queryToken.trim() : null;
}

export async function GET(
  req: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const token = extractTicketToken(req);
  if (!token) return err("UNAUTHORIZED", "Ticket secret token is required", 401);

  const providedHash = hashSecretToken(token);

  try {
    const ticket = await db.ticket.findUnique({
      where: { code },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });
    if (!ticket) return err("NOT_FOUND", "Ticket not found", 404);
    if (!timingSafeEqualHex(ticket.accessHash, providedHash)) {
      return err("FORBIDDEN", "Invalid ticket access token", 403);
    }
    const { accessHash: _hidden, ...safeTicket } = ticket;
    void _hidden;
    return ok(safeTicket);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const ticket = getMemoryDb().tickets.find((t) => t.code === code);
      if (!ticket) return err("NOT_FOUND", "Ticket not found", 404);
      if (!timingSafeEqualHex(ticket.accessHash, providedHash)) {
        return err("FORBIDDEN", "Invalid ticket access token", 403);
      }
      const { accessHash: _hidden, ...safeTicket } = ticket;
      void _hidden;
      return ok(safeTicket);
    }
    return handlePrismaError(e);
  }
}
