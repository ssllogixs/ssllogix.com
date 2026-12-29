import { okList, parsePagination } from "@/server/api";
import { getPublishedCareers } from "@/server/catalog";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { page, limit, skip } = parsePagination(req.url, 50);
  const all = await getPublishedCareers();
  return okList(all.slice(skip, skip + limit), page, limit, all.length);
}
