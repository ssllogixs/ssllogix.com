import { ok, err } from "@/server/api";
import {
  getPublishedServiceBySlug,
  getPublishedCaseStudies,
  getPublishedFaqs,
} from "@/server/catalog";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const service = await getPublishedServiceBySlug(slug);
  if (!service) return err("NOT_FOUND", "Service not found", 404);

  const [allCases, faqs] = await Promise.all([
    getPublishedCaseStudies(),
    getPublishedFaqs(6),
  ]);
  const relatedCaseStudies = allCases.filter((c) => c.serviceSlugs.includes(slug)).slice(0, 4);

  return ok({ ...service, relatedCaseStudies, relatedFaqs: faqs });
}
