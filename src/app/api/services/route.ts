import { okList, parsePagination } from "@/server/api";
import { getPublishedServices } from "@/server/catalog";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { page, limit, skip, q, category, searchParams } = parsePagination(req.url, 50);
  const featured = searchParams.get("featured") === "true";

  const list = await getPublishedServices({
    ...(featured ? { featured: true } : {}),
    ...(category ? { category } : {}),
  });

  const ql = q.toLowerCase();
  const filtered = ql
    ? list.filter(
        (s) =>
          s.name.toLowerCase().includes(ql) ||
          s.shortPitch.toLowerCase().includes(ql) ||
          s.description.toLowerCase().includes(ql)
      )
    : list;

  return okList(filtered.slice(skip, skip + limit), page, limit, filtered.length);
}
