import { ok } from "@/server/api";
import {
  getPublishedServices,
  getPublishedPosts,
  getPublishedCaseStudies,
  getPublishedFaqs,
  getPublishedCareers,
} from "@/server/catalog";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").trim().toLowerCase();
  if (q.length < 2) {
    return ok({ services: [], posts: [], caseStudies: [], faqs: [], careers: [] });
  }

  const [allServices, allPosts, allCases, allFaqs, allCareers] = await Promise.all([
    getPublishedServices(),
    getPublishedPosts(),
    getPublishedCaseStudies(),
    getPublishedFaqs(),
    getPublishedCareers(),
  ]);

  return ok({
    services: allServices
      .filter((s) => s.name.toLowerCase().includes(q) || s.shortPitch.toLowerCase().includes(q))
      .slice(0, 6)
      .map((s) => ({ slug: s.slug, name: s.name, category: s.category, shortPitch: s.shortPitch })),
    posts: allPosts
      .filter((p) => p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q))
      .slice(0, 5)
      .map((p) => ({ slug: p.slug, title: p.title, category: p.category, excerpt: p.excerpt })),
    caseStudies: allCases
      .filter((c) => c.title.toLowerCase().includes(q) || c.summary.toLowerCase().includes(q))
      .slice(0, 4)
      .map((c) => ({ slug: c.slug, title: c.title, headlineMetric: c.headlineMetric })),
    faqs: allFaqs
      .filter((f) => f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q))
      .slice(0, 4)
      .map((f) => ({ id: f.id, question: f.question, category: f.category })),
    careers: allCareers
      .filter((c) => c.title.toLowerCase().includes(q) || c.location.toLowerCase().includes(q))
      .slice(0, 4)
      .map((c) => ({ slug: c.slug, title: c.title, location: c.location, type: c.type })),
  });
}
