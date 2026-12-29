import { db } from "@/server/db";
import { ok, err, zodErr, parseJson, handlePrismaError } from "@/server/api";
import { newsletterSubscribeSchema } from "@/lib/schemas";
import { getClientIp, hashIp, verifySameOrigin } from "@/server/auth";
import { checkRateLimit } from "@/server/ratelimit";
import { verifyTurnstile } from "@/server/turnstile";
import { sendNewsletterWelcomeEmail } from "@/server/email";
import { isDbUnavailable } from "@/server/catalog";
import { getMemoryDb, newMemId } from "@/server/memory-store";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return err("FORBIDDEN_ORIGIN", "Foreign origin rejected", 403);

  const ip = getClientIp(req);
  const rl = await checkRateLimit(`newsletter:${hashIp(ip)}`, 10, 60 * 60 * 1000);
  if (!rl.allowed) return err("RATE_LIMITED", "Rate limit exceeded", 429);

  const body = await parseJson(req);
  const parsed = newsletterSubscribeSchema.safeParse(body);
  if (!parsed.success) return zodErr(parsed.error);

  if (!(await verifyTurnstile(parsed.data.turnstileToken, ip))) {
    return err("CAPTCHA_FAILED", "Bot verification failed", 400);
  }

  const email = parsed.data.email.toLowerCase();
  try {
    const existing = await db.subscriber.findUnique({ where: { email } });
    if (existing && !existing.unsubscribedAt) {
      return err("CONFLICT", "This email is already subscribed.", 409);
    }
    const sub = existing
      ? await db.subscriber.update({ where: { id: existing.id }, data: { unsubscribedAt: null } })
      : await db.subscriber.create({ data: { email } });

    await sendNewsletterWelcomeEmail(sub.email, sub.unsubToken);
    return ok({ id: sub.id, email: sub.email, subscribed: true }, 201);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const mem = getMemoryDb();
      const existing = mem.subscribers.find((s) => s.email === email);
      if (existing && !existing.unsubscribedAt) {
        return err("CONFLICT", "This email is already subscribed.", 409);
      }
      const sub = existing
        ? ((existing.unsubscribedAt = null), existing)
        : { id: newMemId("sub"), email, unsubToken: newMemId("unsub"), unsubscribedAt: null, createdAt: new Date() };
      if (!existing) mem.subscribers.unshift(sub);
      return ok({ id: sub.id, email: sub.email, subscribed: true }, 201);
    }
    return handlePrismaError(e);
  }
}
