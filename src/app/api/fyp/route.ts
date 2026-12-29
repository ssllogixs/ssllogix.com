import { db } from "@/server/db";
import { ok, err, zodErr, parseJson, handlePrismaError } from "@/server/api";
import { fypSubmitSchema } from "@/lib/schemas";
import { getClientIp, hashIp, verifySameOrigin } from "@/server/auth";
import { checkRateLimit } from "@/server/ratelimit";
import { verifyTurnstile } from "@/server/turnstile";
import { notifyNewLead } from "@/server/email";
import { isDbUnavailable } from "@/server/catalog";
import { getMemoryDb, newMemId } from "@/server/memory-store";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return err("FORBIDDEN_ORIGIN", "Foreign origin rejected", 403);

  const ip = getClientIp(req);
  const rl = await checkRateLimit(`fyp:${hashIp(ip)}`, 10, 60 * 60 * 1000);
  if (!rl.allowed) return err("RATE_LIMITED", "Rate limit exceeded. Try again later.", 429);

  const body = await parseJson(req);
  const parsed = fypSubmitSchema.safeParse(body);
  if (!parsed.success) return zodErr(parsed.error);

  if (!(await verifyTurnstile(parsed.data.turnstileToken, ip))) {
    return err("CAPTCHA_FAILED", "Bot verification failed", 400);
  }

  const extraData = {
    university: parsed.data.university,
    degreeLevel: parsed.data.degreeLevel,
    domain: parsed.data.domain,
    topicTitle: parsed.data.topicTitle,
    deadline: parsed.data.deadline || null,
  };

  try {
    const lead = await db.lead.create({
      data: {
        type: "FYP",
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        phone: parsed.data.phone,
        message: parsed.data.notes || parsed.data.topicTitle,
        data: extraData,
      },
    });
    await notifyNewLead(lead);
    return ok({ id: lead.id, type: lead.type, createdAt: lead.createdAt }, 201);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const now = new Date();
      const id = newMemId("lead");
      getMemoryDb().leads.unshift({
        id,
        type: "FYP",
        status: "NEW",
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        phone: parsed.data.phone,
        company: null,
        message: parsed.data.notes || parsed.data.topicTitle,
        data: extraData,
        fileKey: null,
        adminNote: null,
        createdAt: now,
        updatedAt: now,
      });
      return ok({ id, type: "FYP", createdAt: now }, 201);
    }
    return handlePrismaError(e);
  }
}
