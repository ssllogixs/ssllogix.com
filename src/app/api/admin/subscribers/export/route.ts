import { db } from "@/server/db";
import { err } from "@/server/api";
import { requireAdminSession } from "@/server/auth";
import { toCsv } from "@/lib/utils";
import { getMemoryDb } from "@/server/memory-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  let subs: Array<{
    id: string;
    email: string;
    unsubscribedAt: Date | null;
    createdAt: Date;
  }> = [];

  try {
    subs = await db.subscriber.findMany({ orderBy: { createdAt: "desc" } });
  } catch {
    subs = getMemoryDb().subscribers;
  }

  const csv = toCsv(
    ["ID", "Email", "Status", "Subscribed At", "Unsubscribed At"],
    subs.map((s) => [
      s.id,
      s.email,
      s.unsubscribedAt ? "UNSUBSCRIBED" : "ACTIVE",
      s.createdAt.toISOString(),
      s.unsubscribedAt ? s.unsubscribedAt.toISOString() : "",
    ])
  );

  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="ssl-logics-subscribers-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
