import { ok, err } from "@/server/api";
import { getPublishedPageBySlug } from "@/server/catalog";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const page = await getPublishedPageBySlug(slug);
  if (!page) return err("NOT_FOUND", "Page not found", 404);
  return ok(page);
}
