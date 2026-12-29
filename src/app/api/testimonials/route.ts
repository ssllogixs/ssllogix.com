import { db } from "@/server/db";
import { ok, okList, err, zodErr, parseJson, parsePagination, handlePrismaError } from "@/server/api";
import { publicTestimonialSchema } from "@/lib/schemas";
import { getClientIp, hashIp, verifySameOrigin } from "@/server/auth";
import { checkRateLimit } from "@/server/ratelimit";
import { verifyTurnstile } from "@/server/turnstile";
import { getPublishedTestimonials, isDbUnavailable } from "@/server/catalog";
import { getMemoryDb, newMemId } from "@/server/memory-store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { page, limit, skip } = parsePagination(req.url, 20);
    const items = await getPublishedTestimonials();
    return okList(items.slice(skip, skip + limit), page, limit, items.length);
  } catch (e) {
    return handlePrismaError(e);
  }
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return err("FORBIDDEN_ORIGIN", "Foreign origin rejected", 403);

  const ip = getClientIp(req);
  const rl = await checkRateLimit(`testimonials:${hashIp(ip)}`, 10, 60 * 60 * 1000);
  if (!rl.allowed) return err("RATE_LIMITED", "Too many submissions. Please try again later.", 429);

  const body = await parseJson(req);
  const parsed = publicTestimonialSchema.safeParse(body);
  if (!parsed.success) return zodErr(parsed.error);

  if (!(await verifyTurnstile(parsed.data.turnstileToken, ip))) {
    return err("CAPTCHA_FAILED", "Bot verification failed", 400);
  }

  try {
    const created = await db.testimonial.create({
      data: {
        clientName: parsed.data.clientName,
        role: parsed.data.role,
        company: parsed.data.company,
        serviceSlug: parsed.data.serviceSlug || null,
        rating: parsed.data.rating,
        quote: parsed.data.quote,
        status: "DRAFT",
      },
    });
    return ok(created, 201);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const created = {
        id: newMemId("test"),
        clientName: parsed.data.clientName,
        role: parsed.data.role,
        company: parsed.data.company,
        serviceSlug: parsed.data.serviceSlug || null,
        rating: parsed.data.rating,
        quote: parsed.data.quote,
        avatarUrl: null,
        videoUrl: null,
        status: "DRAFT",
        createdAt: new Date(),
      };
      getMemoryDb().cms.testimonials.unshift(created);
      return ok(created, 201);
    }
    return handlePrismaError(e);
  }
}
