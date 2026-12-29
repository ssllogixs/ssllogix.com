import { db } from "@/server/db";
import { ok, err, handlePrismaError } from "@/server/api";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const post = await db.blogPost.findFirst({
      where: { slug, status: "PUBLISHED" },
    });
    if (!post) return err("NOT_FOUND", "Blog post not found", 404);
    return ok(post);
  } catch (e) {
    return handlePrismaError(e);
  }
}
