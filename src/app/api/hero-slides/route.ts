import { okList, parsePagination } from "@/server/api";
import { getPublishedHeroSlides } from "@/server/catalog";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { page, limit, skip } = parsePagination(req.url, 20);
  const all = await getPublishedHeroSlides();
  return okList(all.slice(skip, skip + limit), page, limit, all.length);
}
