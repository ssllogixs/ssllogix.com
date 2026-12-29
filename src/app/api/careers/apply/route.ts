import { db } from "@/server/db";
import { ok, err, zodErr, parseJson, handlePrismaError } from "@/server/api";
import { careerApplySchema } from "@/lib/schemas";
import { getClientIp, hashIp, verifySameOrigin } from "@/server/auth";
import { checkRateLimit } from "@/server/ratelimit";
import { verifyTurnstile } from "@/server/turnstile";
import { notifyNewLead } from "@/server/email";
import { getPublishedCareerBySlug, isDbUnavailable } from "@/server/catalog";
import { getMemoryDb, newMemId } from "@/server/memory-store";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return err("FORBIDDEN_ORIGIN", "Foreign origin rejected", 403);

  const ip = getClientIp(req);
  const rl = await checkRateLimit(`careers:${hashIp(ip)}`, 10, 60 * 60 * 1000);
  if (!rl.allowed) return err("RATE_LIMITED", "Rate limit exceeded. Try again later.", 429);

  const body = await parseJson(req);
  const parsed = careerApplySchema.safeParse(body);
  if (!parsed.success) return zodErr(parsed.error);

  if (!(await verifyTurnstile(parsed.data.turnstileToken, ip))) {
    return err("CAPTCHA_FAILED", "Bot verification failed", 400);
  }

  const career = await getPublishedCareerBySlug(parsed.data.careerSlug);
  if (!career) return err("NOT_FOUND", "Career position not found or closed", 404);

  try {
    const lead = await db.lead.create({
      data: {
        type: "CAREER",
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        phone: parsed.data.phone || null,
        fileKey: parsed.data.fileKey || null,
        message: parsed.data.coverNote || `Application for ${career.title}`,
        data: {
          careerSlug: career.slug,
          careerTitle: career.title,
          portfolioUrl: parsed.data.portfolioUrl || null,
        },
      },
    });
    await notifyNewLead(lead);
    return ok({ id: lead.id, careerSlug: career.slug, createdAt: lead.createdAt }, 201);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const now = new Date();
      const id = newMemId("lead");
      getMemoryDb().leads.unshift({
        id,
        type: "CAREER",
        status: "NEW",
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        phone: parsed.data.phone || null,
        company: null,
        fileKey: parsed.data.fileKey || null,
        message: parsed.data.coverNote || `Application for ${career.title}`,
        data: { careerSlug: career.slug, careerTitle: career.title, portfolioUrl: parsed.data.portfolioUrl || null },
        adminNote: null,
        createdAt: now,
        updatedAt: now,
      });
      return ok({ id, careerSlug: career.slug, createdAt: now }, 201);
    }
    return handlePrismaError(e);
  }
}
