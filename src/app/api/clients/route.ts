import { okList, parsePagination } from "@/server/api";
import { getPublishedClientLogos } from "@/server/catalog";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { page, limit, skip } = parsePagination(req.url, 50);
  const all = await getPublishedClientLogos();
  return okList(all.slice(skip, skip + limit), page, limit, all.length);
}
