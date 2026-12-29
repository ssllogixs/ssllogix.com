import { okList, parsePagination } from "@/server/api";
import { getPublishedTeamMembers } from "@/server/catalog";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { page, limit, skip } = parsePagination(req.url, 50);
  const all = await getPublishedTeamMembers();
  return okList(all.slice(skip, skip + limit), page, limit, all.length);
}
