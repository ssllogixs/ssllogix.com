import { ok, err, zodErr, parseJson } from "@/server/api";
import { adminMediaPresignSchema } from "@/lib/schemas";
import { requireAdminSession, verifySameOrigin } from "@/server/auth";
import { createPresignedUpload } from "@/server/storage";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return err("FORBIDDEN_ORIGIN", "Foreign origin rejected", 403);
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  const body = await parseJson(req);
  const parsed = adminMediaPresignSchema.safeParse(body);
  if (!parsed.success) return zodErr(parsed.error);

  try {
    const presigned = await createPresignedUpload({
      prefix: "media",
      mime: parsed.data.mime,
      size: parsed.data.size,
    });
    return ok(presigned);
  } catch (e) {
    const msg = (e as Error).message;
    if (msg === "STORAGE_NOT_CONFIGURED") {
      return err("STORAGE_NOT_CONFIGURED", "Cloudflare R2 storage is not configured.", 503);
    }
    return err("UPLOAD_ERROR", msg, 400);
  }
}
