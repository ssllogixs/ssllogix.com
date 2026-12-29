import { db } from "@/server/db";
import { ok, err, handlePrismaError } from "@/server/api";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const item = await db.caseStudy.findFirst({
      where: { slug, status: "PUBLISHED" },
    });
    if (!item) return err("NOT_FOUND", "Case study not found", 404);
    return ok(item);
  } catch (e) {
    return handlePrismaError(e);
  }
}
