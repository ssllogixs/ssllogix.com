import { okList, parsePagination } from "@/server/api";
import { getPublishedFaqs } from "@/server/catalog";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { page, limit, skip, category, q } = parsePagination(req.url, 50);
  const all = await getPublishedFaqs();
  const ql = q.toLowerCase();
  const filtered = all.filter((f) => {
    if (category && f.category !== category) return false;
    if (ql && !`${f.question} ${f.answer}`.toLowerCase().includes(ql)) return false;
    return true;
  });
  return okList(filtered.slice(skip, skip + limit), page, limit, filtered.length);
}
