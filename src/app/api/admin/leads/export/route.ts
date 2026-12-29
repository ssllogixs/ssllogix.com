import { db } from "@/server/db";
import { err } from "@/server/api";
import { requireAdminSession } from "@/server/auth";
import { toCsv } from "@/lib/utils";
import { getMemoryDb } from "@/server/memory-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  let leads: Array<{
    id: string;
    type: string;
    status: string;
    fullName: string;
    email: string;
    phone: string | null;
    company: string | null;
    message: string | null;
    adminNote: string | null;
    createdAt: Date;
  }> = [];

  try {
    leads = await db.lead.findMany({ orderBy: { createdAt: "desc" } });
  } catch {
    leads = getMemoryDb().leads;
  }

  const csv = toCsv(
    ["ID", "Type", "Status", "Full Name", "Email", "Phone", "Company", "Message", "Admin Note", "Created At"],
    leads.map((l) => [
      l.id,
      l.type,
      l.status,
      l.fullName,
      l.email,
      l.phone ?? "",
      l.company ?? "",
      l.message ?? "",
      l.adminNote ?? "",
      l.createdAt.toISOString(),
    ])
  );

  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="ssl-logics-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
