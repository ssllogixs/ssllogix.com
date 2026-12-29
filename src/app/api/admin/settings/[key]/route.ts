import { db } from "@/server/db";
import { ok, err, zodErr, parseJson, handlePrismaError } from "@/server/api";
import { adminSettingUpdateSchema } from "@/lib/schemas";
import { getClientIp, hashIp, logAudit, requireAdminSession, verifySameOrigin } from "@/server/auth";
import { isDbUnavailable } from "@/server/catalog";
import { getMemoryDb } from "@/server/memory-store";

export const dynamic = "force-dynamic";

const ALLOWED_KEYS = new Set([
  "brand",
  "theme",
  "motion",
  "nav",
  "footer",
  "home",
  "pricing",
  "seo",
  "contact",
]);

export async function GET(
  _req: Request,
  context: { params: Promise<{ key: string }> }
) {
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  const { key } = await context.params;
  if (!ALLOWED_KEYS.has(key)) return err("NOT_FOUND", "Unknown setting key", 404);

  try {
    const row = await db.setting.findUnique({ where: { key } });
    return ok(row ?? { key, value: {} });
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      return ok({ key, value: getMemoryDb().settings[key] ?? {} });
    }
    return handlePrismaError(e);
  }
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ key: string }> }
) {
  if (!verifySameOrigin(req)) return err("FORBIDDEN_ORIGIN", "Foreign origin rejected", 403);
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  const { key } = await context.params;
  if (!ALLOWED_KEYS.has(key)) return err("NOT_FOUND", "Unknown setting key", 404);

  const body = await parseJson(req);
  const parsed = adminSettingUpdateSchema.safeParse(body);
  if (!parsed.success) return zodErr(parsed.error);

  try {
    const saved = await db.setting.upsert({
      where: { key },
      update: { value: parsed.data.value as object },
      create: { key, value: parsed.data.value as object },
    });
    await logAudit("UPDATE_SETTING", "Setting", key, hashIp(getClientIp(req)));
    return ok(saved);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      getMemoryDb().settings[key] = parsed.data.value;
      await logAudit("UPDATE_SETTING", "Setting", key, hashIp(getClientIp(req)));
      return ok({ key, value: parsed.data.value, updatedAt: new Date() });
    }
    return handlePrismaError(e);
  }
}
