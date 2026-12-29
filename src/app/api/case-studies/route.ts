import { okList, parsePagination } from "@/server/api";
import { getPublishedCaseStudies } from "@/server/catalog";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { page, limit, skip, q, searchParams } = parsePagination(req.url, 20);
  const featured = searchParams.get("featured") === "true";
  const serviceSlug = searchParams.get("service") || "";

  const all = await getPublishedCaseStudies();
  const ql = q.toLowerCase();
  const filtered = all.filter((c) => {
    if (featured && !c.isFeatured) return false;
    if (serviceSlug && !c.serviceSlugs.includes(serviceSlug)) return false;
    if (ql && !`${c.title} ${c.summary} ${c.clientName}`.toLowerCase().includes(ql)) return false;
    return true;
  });

  return okList(filtered.slice(skip, skip + limit), page, limit, filtered.length);
}
