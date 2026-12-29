import { db } from "@/server/db";
import { ok, err, handlePrismaError } from "@/server/api";
import { getClientIp, hashIp, logAudit, requireAdminSession, verifySameOrigin } from "@/server/auth";
import { deleteStoredObject } from "@/server/storage";

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return err("FORBIDDEN_ORIGIN", "Foreign origin rejected", 403);
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  try {
    const { id } = await context.params;
    const media = await db.media.findUnique({ where: { id } });
    if (!media) return err("NOT_FOUND", "Media item not found", 404);

    await deleteStoredObject(media.key).catch(() => {});
    await db.media.delete({ where: { id } });
    await logAudit("DELETE", "Media", id, hashIp(getClientIp(req)));
    return ok({ deleted: true, id });
  } catch (e) {
    return handlePrismaError(e);
  }
}
