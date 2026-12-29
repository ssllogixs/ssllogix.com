import { db } from "@/server/db";
import { ok, err, zodErr, parseJson, handlePrismaError } from "@/server/api";
import { ticketCreateSchema } from "@/lib/schemas";
import {
  generateSecretToken,
  generateTicketCode,
  getClientIp,
  hashIp,
  hashSecretToken,
  verifySameOrigin,
} from "@/server/auth";
import { checkRateLimit } from "@/server/ratelimit";
import { verifyTurnstile } from "@/server/turnstile";
import { sendTicketLinkEmail } from "@/server/email";
import { isDbUnavailable } from "@/server/catalog";
import { getMemoryDb, newMemId } from "@/server/memory-store";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return err("FORBIDDEN_ORIGIN", "Foreign origin rejected", 403);

  const ip = getClientIp(req);
  const rl = await checkRateLimit(`tickets:${hashIp(ip)}`, 10, 60 * 60 * 1000);
  if (!rl.allowed) return err("RATE_LIMITED", "Too many ticket requests. Try again later.", 429);

  const body = await parseJson(req);
  const parsed = ticketCreateSchema.safeParse(body);
  if (!parsed.success) return zodErr(parsed.error);

  if (!(await verifyTurnstile(parsed.data.turnstileToken, ip))) {
    return err("CAPTCHA_FAILED", "Bot verification failed", 400);
  }

  const code = generateTicketCode();
  const secretToken = generateSecretToken();
  const accessHash = hashSecretToken(secretToken);

  try {
    const ticket = await db.ticket.create({
      data: {
        code,
        accessHash,
        name: parsed.data.name,
        email: parsed.data.email,
        subject: parsed.data.subject,
        priority: parsed.data.priority,
        messages: { create: { sender: "VISITOR", body: parsed.data.message } },
      },
      select: {
        id: true,
        code: true,
        name: true,
        email: true,
        subject: true,
        status: true,
        priority: true,
        createdAt: true,
      },
    });

    await sendTicketLinkEmail({
      to: ticket.email,
      name: ticket.name,
      code: ticket.code,
      secretToken,
      subject: ticket.subject,
    });

    return ok(
      {
        ticket,
        code: ticket.code,
        token: secretToken,
        accessPath: `/support/${ticket.code}?token=${encodeURIComponent(secretToken)}`,
      },
      201
    );
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const now = new Date();
      const id = newMemId("tkt");
      const devTicket = {
        id,
        code,
        accessHash,
        name: parsed.data.name,
        email: parsed.data.email,
        subject: parsed.data.subject,
        status: "OPEN",
        priority: parsed.data.priority,
        messages: [{ id: newMemId("tmsg"), ticketId: id, sender: "VISITOR", body: parsed.data.message, createdAt: now }],
        createdAt: now,
        updatedAt: now,
      };
      getMemoryDb().tickets.unshift(devTicket);
      return ok(
        {
          ticket: { id, code, name: devTicket.name, email: devTicket.email, subject: devTicket.subject, status: devTicket.status, priority: devTicket.priority, createdAt: now },
          code,
          token: secretToken,
          accessPath: `/support/${code}?token=${encodeURIComponent(secretToken)}`,
        },
        201
      );
    }
    return handlePrismaError(e);
  }
}
