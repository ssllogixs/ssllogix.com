import { db } from "@/server/db";
import { ok, err, zodErr, parseJson, handlePrismaError } from "@/server/api";
import { newsletterUnsubscribeSchema } from "@/lib/schemas";

export async function POST(req: Request) {
  const body = await parseJson(req);
  const parsed = newsletterUnsubscribeSchema.safeParse(body);
  if (!parsed.success) return zodErr(parsed.error);

  try {
    const sub = await db.subscriber.findUnique({
      where: { unsubToken: parsed.data.token },
    });
    if (!sub) {
      return err("NOT_FOUND", "Invalid unsubscribe token", 404);
    }

    await db.subscriber.update({
      where: { id: sub.id },
      data: { unsubscribedAt: new Date() },
    });

    return ok({ unsubscribed: true, email: sub.email });
  } catch (e) {
    return handlePrismaError(e);
  }
}
