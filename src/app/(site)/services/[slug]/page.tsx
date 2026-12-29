import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, Layers } from "lucide-react";
import {
  getPublishedServiceBySlug,
  getPublishedCaseStudies,
  getPublishedFaqs,
  getPublishedServices,
} from "@/server/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { MarkdownView } from "@/components/ui/MarkdownView";
import { JsonLd } from "@/components/ui/JsonLd";
import { formatUsd, SERVICE_CATEGORY_LABELS } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await getPublishedServiceBySlug(slug);
  if (!service) return { title: "Service Not Found" };
  return {
    title: service.seoTitle || service.name,
    description: service.seoDescription || service.shortPitch,
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = await getPublishedServiceBySlug(slug);
  if (!service) notFound();

  const [allCases, faqs, allCategoryServices] = await Promise.all([
    getPublishedCaseStudies(),
    getPublishedFaqs(4),
    getPublishedServices({ category: service.category }),
  ]);
  const relatedCases = allCases.filter((c) => c.serviceSlugs.includes(slug)).slice(0, 3);
  const siblingServices = allCategoryServices.filter((s) => s.slug !== slug).slice(0, 3);

  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description: service.shortPitch,
    url: `${baseUrl}/services/${service.slug}`,
    provider: { "@type": "Organization", name: "SSL Logics", url: baseUrl },
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: service.basePriceUsd,
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <JsonLd data={serviceJsonLd} />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Services", href: "/services" },
          { label: service.name },
        ]}
      />

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Main Content */}
        <div className="space-y-8 lg:col-span-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#00D4FF]/30 bg-[#0B1A42]/80 px-3.5 py-1 text-xs font-semibold text-[#00D4FF]">
              <ServiceIcon name={service.icon} className="h-3.5 w-3.5" />
              <span>{SERVICE_CATEGORY_LABELS[service.category] || service.category}</span>
            </div>
            <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
              {service.name}
            </h1>
            <p className="text-lg leading-relaxed text-[#F4F7FC]/80">{service.shortPitch}</p>
          </div>

          <LuxuryCard tilt={false} className="p-7 sm:p-8">
            <MarkdownView content={service.description} />
          </LuxuryCard>

          {service.deliverables.length > 0 && (
            <LuxuryCard tilt={false} className="space-y-4 p-7">
              <h2 className="font-display text-xl font-bold text-white">Key Deliverables</h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {service.deliverables.map((d) => (
                  <li key={d} className="flex items-start gap-2.5 text-sm text-[#F4F7FC]/85">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00D4FF]" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </LuxuryCard>
          )}

          {relatedCases.length > 0 && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-white">Related Case Studies</h2>
              <div className="grid gap-5 sm:grid-cols-2">
                {relatedCases.map((c) => (
                  <Link key={c.id} href={`/portfolio/${c.slug}`}>
                    <LuxuryCard className="h-full">
                      <span className="text-xs font-bold text-[#FFA800]">{c.headlineMetric}</span>
                      <h3 className="mt-2 font-display text-lg font-bold text-white">{c.title}</h3>
                      <p className="mt-1.5 text-xs text-white/70">{c.summary}</p>
                    </LuxuryCard>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {faqs.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold text-white">Common Questions</h2>
                <Link href="/faq" className="text-xs font-semibold text-[#00D4FF] hover:underline">
                  All FAQs →
                </Link>
              </div>
              <div className="space-y-3">
                {faqs.map((f) => (
                  <details
                    key={f.id}
                    className="group rounded-2xl border border-white/10 bg-[#0B1A42]/65 p-5"
                  >
                    <summary className="cursor-pointer list-none font-display text-sm font-bold text-white">
                      {f.question}
                    </summary>
                    <p className="mt-3 text-sm leading-relaxed text-[#F4F7FC]/75">{f.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Sidebar */}
        <div className="space-y-6 lg:col-span-4">
          <div className="sticky top-28 space-y-6">
            <LuxuryCard tilt={false} className="space-y-5 border-[#00D4FF]/35 p-7">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFA800]">
                  Typical Starting Scope
                </p>
                <p className="mt-2 font-display text-4xl font-extrabold text-gradient-luxury">
                  {formatUsd(service.basePriceUsd)}
                </p>
                <p className="mt-1 text-xs text-white/60">
                  Final scope scales by tier, integrations, and timeline.
                </p>
              </div>

              <div className="space-y-2.5">
                <Link
                  href={`/pricing?service=${service.slug}`}
                  className="btn-luxury w-full py-3.5 text-sm"
                >
                  <span>Estimate This Service</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/contact" className="btn-ghost w-full py-3 text-sm">
                  Book Architecture Call
                </Link>
              </div>

              {service.techStack.length > 0 && (
                <div className="border-t border-white/10 pt-5">
                  <p className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#00D4FF]">
                    <Layers className="h-3.5 w-3.5" />
                    <span>Core Stack</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {service.techStack.map((t) => (
                      <span
                        key={t}
                        className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-white/85"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </LuxuryCard>

            {siblingServices.length > 0 && (
              <LuxuryCard tilt={false} className="space-y-3 p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-white/60">
                  Related Capabilities
                </p>
                <div className="space-y-2">
                  {siblingServices.map((s) => (
                    <Link
                      key={s.id}
                      href={`/services/${s.slug}`}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-white/85 hover:bg-white/10 hover:text-[#00D4FF]"
                    >
                      <span>{s.name}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  ))}
                </div>
              </LuxuryCard>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
