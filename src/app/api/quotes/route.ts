import { db } from "@/server/db";
import { ok, err, zodErr, parseJson, handlePrismaError } from "@/server/api";
import { quoteSubmitSchema } from "@/lib/schemas";
import { getClientIp, hashIp, verifySameOrigin } from "@/server/auth";
import { checkRateLimit } from "@/server/ratelimit";
import { verifyTurnstile } from "@/server/turnstile";
import { estimateQuoteFromDb } from "@/server/pricing";
import { notifyNewLead } from "@/server/email";
import { isDbUnavailable } from "@/server/catalog";
import { getMemoryDb, newMemId } from "@/server/memory-store";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return err("FORBIDDEN_ORIGIN", "Foreign origin rejected", 403);

  const ip = getClientIp(req);
  const rl = await checkRateLimit(`quotes:${hashIp(ip)}`, 10, 60 * 60 * 1000);
  if (!rl.allowed) return err("RATE_LIMITED", "Rate limit exceeded. Try again later.", 429);

  const body = await parseJson(req);
  const parsed = quoteSubmitSchema.safeParse(body);
  if (!parsed.success) return zodErr(parsed.error);

  if (!(await verifyTurnstile(parsed.data.turnstileToken, ip))) {
    return err("CAPTCHA_FAILED", "Bot verification failed", 400);
  }

  const estimate = await estimateQuoteFromDb(
    parsed.data.serviceSlugs,
    parsed.data.tier,
    parsed.data.timeline
  );

  try {
    const lead = await db.lead.create({
      data: {
        type: "QUOTE",
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        phone: parsed.data.phone || null,
        company: parsed.data.company || null,
        message: parsed.data.message || null,
        data: {
          serviceSlugs: parsed.data.serviceSlugs,
          tier: parsed.data.tier,
          timeline: parsed.data.timeline,
          estimate: estimate as unknown as Record<string, unknown>,
        } as object,
      },
    });
    await notifyNewLead(lead);
    return ok({ id: lead.id, estimate, createdAt: lead.createdAt }, 201);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const now = new Date();
      const id = newMemId("lead");
      getMemoryDb().leads.unshift({
        id,
        type: "QUOTE",
        status: "NEW",
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        phone: parsed.data.phone || null,
        company: parsed.data.company || null,
        message: parsed.data.message || null,
        data: { serviceSlugs: parsed.data.serviceSlugs, tier: parsed.data.tier, timeline: parsed.data.timeline, estimate },
        fileKey: null,
        adminNote: null,
        createdAt: now,
        updatedAt: now,
      });
      return ok({ id, estimate, createdAt: now }, 201);
    }
    return handlePrismaError(e);
  }
}
