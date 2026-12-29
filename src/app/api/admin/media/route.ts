import { db } from "@/server/db";
import { ok, okList, err, zodErr, parseJson, parsePagination, handlePrismaError } from "@/server/api";
import { adminMediaCreateSchema } from "@/lib/schemas";
import { getClientIp, hashIp, logAudit, requireAdminSession, verifySameOrigin } from "@/server/auth";
import { isDbUnavailable } from "@/server/catalog";
import { getMemoryDb, newMemId } from "@/server/memory-store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  const { page, limit, skip, q } = parsePagination(req.url, 30);
  try {
    const where = q
      ? {
          OR: [
            { key: { contains: q, mode: "insensitive" as const } },
            { alt: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {};
    const [items, total] = await Promise.all([
      db.media.findMany({ where, orderBy: { createdAt: "desc" }, skip, take: limit }),
      db.media.count({ where }),
    ]);
    return okList(items, page, limit, total);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const items = getMemoryDb().media;
      return okList(items.slice(skip, skip + limit), page, limit, items.length);
    }
    return handlePrismaError(e);
  }
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return err("FORBIDDEN_ORIGIN", "Foreign origin rejected", 403);
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  const body = await parseJson(req);
  const parsed = adminMediaCreateSchema.safeParse(body);
  if (!parsed.success) return zodErr(parsed.error);

  const basePublic = (process.env.R2_PUBLIC_URL || "").replace(/\/$/, "");
  const fallbackUrl = basePublic
    ? `${basePublic}/${parsed.data.key}`
    : `r2://${process.env.R2_BUCKET || "ssl-logics"}/${parsed.data.key}`;

  try {
    const media = await db.media.create({
      data: {
        key: parsed.data.key,
        url: parsed.data.url || fallbackUrl,
        mime: parsed.data.mime || "application/octet-stream",
        size: parsed.data.size ?? 0,
        alt: parsed.data.alt || null,
      },
    });
    await logAudit("CREATE", "Media", media.id, hashIp(getClientIp(req)));
    return ok(media, 201);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const media = {
        id: newMemId("med"),
        key: parsed.data.key,
        url: parsed.data.url || fallbackUrl,
        mime: parsed.data.mime || "application/octet-stream",
        size: parsed.data.size ?? 0,
        alt: parsed.data.alt || null,
        createdAt: new Date(),
      };
      getMemoryDb().media.unshift(media);
      return ok(media, 201);
    }
    return handlePrismaError(e);
  }
}
