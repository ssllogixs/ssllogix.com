import { db } from "@/server/db";
import { ok, err, handlePrismaError } from "@/server/api";
import { requireAdminSession } from "@/server/auth";
import { isDbUnavailable } from "@/server/catalog";
import { getMemoryDb } from "@/server/memory-store";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  const { id } = await context.params;
  try {
    const chat = await db.chatSession.findUnique({
      where: { id },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });
    if (!chat) return err("NOT_FOUND", "Chat session not found", 404);
    return ok(chat);
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const chat = getMemoryDb().chats.find((c) => c.id === id);
      if (!chat) return err("NOT_FOUND", "Chat session not found", 404);
      return ok(chat);
    }
    return handlePrismaError(e);
  }
}
