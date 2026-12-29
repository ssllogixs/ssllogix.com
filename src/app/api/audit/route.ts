import { db } from "@/server/db";
import { ok, err, zodErr, parseJson, handlePrismaError } from "@/server/api";
import { auditSubmitSchema } from "@/lib/schemas";
import { getClientIp, hashIp, verifySameOrigin } from "@/server/auth";
import { checkRateLimit } from "@/server/ratelimit";
import { verifyTurnstile } from "@/server/turnstile";
import { assertSafeUrl, runWebsiteAudit, type AuditReport } from "@/server/safe-fetch";
import { notifyNewLead } from "@/server/email";
import { isDbUnavailable } from "@/server/catalog";
import { getMemoryDb, newMemId } from "@/server/memory-store";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return err("FORBIDDEN_ORIGIN", "Foreign origin rejected", 403);

  const ip = getClientIp(req);
  const rl = await checkRateLimit(`audit:${hashIp(ip)}`, 10, 60 * 60 * 1000);
  if (!rl.allowed) return err("RATE_LIMITED", "Rate limit exceeded. Try again later.", 429);

  const body = await parseJson(req);
  const parsed = auditSubmitSchema.safeParse(body);
  if (!parsed.success) return zodErr(parsed.error);

  if (!(await verifyTurnstile(parsed.data.turnstileToken, ip))) {
    return err("CAPTCHA_FAILED", "Bot verification failed", 400);
  }

  try {
    await assertSafeUrl(parsed.data.websiteUrl);
  } catch (e) {
    return err("UNSAFE_URL", (e as Error).message || "Target URL is not permitted", 400);
  }

  let report: AuditReport | null = null;
  let fetchError: string | null = null;
  try {
    report = await runWebsiteAudit(parsed.data.websiteUrl);
  } catch (e) {
    fetchError = (e as Error).message || "Could not reach website";
  }

  try {
    const lead = await db.lead.create({
      data: {
        type: "AUDIT",
        fullName: parsed.data.fullName || "Website Owner",
        email: parsed.data.email,
        message: `Website Audit Request: ${parsed.data.websiteUrl}`,
        data: {
          websiteUrl: parsed.data.websiteUrl,
          report: report as unknown as Record<string, unknown>,
          fetchError,
        } as object,
      },
    });
    await notifyNewLead(lead);
    return ok({ id: lead.id, websiteUrl: parsed.data.websiteUrl, report, fetchError }, 201);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const now = new Date();
      const id = newMemId("lead");
      getMemoryDb().leads.unshift({
        id,
        type: "AUDIT",
        status: "NEW",
        fullName: parsed.data.fullName || "Website Owner",
        email: parsed.data.email,
        phone: null,
        company: null,
        message: `Website Audit Request: ${parsed.data.websiteUrl}`,
        data: { websiteUrl: parsed.data.websiteUrl, report, fetchError },
        fileKey: null,
        adminNote: null,
        createdAt: now,
        updatedAt: now,
      });
      return ok({ id, websiteUrl: parsed.data.websiteUrl, report, fetchError }, 201);
    }
    return handlePrismaError(e);
  }
}
