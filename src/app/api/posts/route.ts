import { okList, parsePagination } from "@/server/api";
import { getPublishedPosts } from "@/server/catalog";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { page, limit, skip, q, category } = parsePagination(req.url, 20);
  const all = await getPublishedPosts();
  const ql = q.toLowerCase();
  const filtered = all.filter((p) => {
    if (category && p.category !== category) return false;
    if (ql && !`${p.title} ${p.excerpt} ${p.content}`.toLowerCase().includes(ql)) return false;
    return true;
  });
  return okList(filtered.slice(skip, skip + limit), page, limit, filtered.length);
}
