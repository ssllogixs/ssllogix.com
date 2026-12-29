import { ok, err, zodErr, parseJson } from "@/server/api";
import { uploadPresignSchema } from "@/lib/schemas";
import { getClientIp, hashIp, verifySameOrigin } from "@/server/auth";
import { checkRateLimit } from "@/server/ratelimit";
import { verifyTurnstile } from "@/server/turnstile";
import { createPresignedUpload } from "@/server/storage";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return err("FORBIDDEN_ORIGIN", "Foreign origin rejected", 403);

  const ip = getClientIp(req);
  const rl = await checkRateLimit(`uploads:${hashIp(ip)}`, 10, 60 * 60 * 1000);
  if (!rl.allowed) return err("RATE_LIMITED", "Upload rate limit exceeded", 429);

  const body = await parseJson(req);
  const parsed = uploadPresignSchema.safeParse(body);
  if (!parsed.success) return zodErr(parsed.error);

  if (!(await verifyTurnstile(parsed.data.turnstileToken, ip))) {
    return err("CAPTCHA_FAILED", "Bot verification failed", 400);
  }

  try {
    const presigned = await createPresignedUpload({
      prefix: "uploads",
      mime: parsed.data.mime,
      size: parsed.data.size,
    });
    return ok(presigned);
  } catch (e) {
    const msg = (e as Error).message;
    if (msg === "STORAGE_NOT_CONFIGURED") {
      return err(
        "STORAGE_NOT_CONFIGURED",
        "Cloudflare R2 storage environment variables are not configured.",
        503
      );
    }
    return err("UPLOAD_ERROR", msg, 400);
  }
}
