import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPublishedServices } from "@/server/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { formatUsd, SERVICE_CATEGORY_LABELS } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Explore all 20 specialized services from SSL Logics across software & ERP, AI & data, digital growth, creative, security, and academic mentorship.",
};

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const sp = await searchParams;
  const activeCat = sp.category || "";

  const services = await getPublishedServices();

  const categories = Object.keys(SERVICE_CATEGORY_LABELS);
  const filtered = activeCat ? services.filter((s) => s.category === activeCat) : services;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Services" }]} />

      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00D4FF]">
            20 Specialized Disciplines
          </p>
          <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
            Every Capability Under One Luxury Studio Roof
          </h1>
          <p className="text-base text-[#F4F7FC]/75">
            Select any service to inspect deliverables, technology stack, related outcomes, and live project estimates.
          </p>
        </div>
        <Link href="/pricing" className="btn-luxury shrink-0 px-6 py-3 text-sm">
          <span>Open Quote Estimator</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Category Filter Pills */}
      <div className="mt-10 flex flex-wrap gap-2">
        <Link
          href="/services"
          className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
            !activeCat
              ? "bg-[#006BFF] text-white"
              : "border border-white/15 bg-white/5 text-white/75 hover:border-[#00D4FF]"
          }`}
        >
          All ({services.length})
        </Link>
        {categories.map((cat) => {
          const count = services.filter((s) => s.category === cat).length;
          if (!count) return null;
          return (
            <Link
              key={cat}
              href={`/services?category=${cat}`}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                activeCat === cat
                  ? "bg-[#006BFF] text-white"
                  : "border border-white/15 bg-white/5 text-white/75 hover:border-[#00D4FF]"
              }`}
            >
              {SERVICE_CATEGORY_LABELS[cat]} ({count})
            </Link>
          );
        })}
      </div>

      {/* Services Grid */}
      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((svc) => (
          <Link key={svc.id} href={`/services/${svc.slug}`} className="group block">
            <LuxuryCard className="flex h-full flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#00D4FF]/25 bg-[#0033A8]/40 text-[#00D4FF] group-hover:bg-[#006BFF] group-hover:text-white">
                    <ServiceIcon name={svc.icon} className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-white/70">
                    {SERVICE_CATEGORY_LABELS[svc.category] || svc.category}
                  </span>
                </div>
                <h2 className="mt-5 font-display text-xl font-bold text-white group-hover:text-[#00D4FF]">
                  {svc.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#F4F7FC]/75">
                  {svc.shortPitch}
                </p>
                {svc.techStack.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {svc.techStack.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-[#00D4FF]/90"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                <span className="text-xs text-white/60">
                  Starting{" "}
                  <strong className="text-sm text-[#FFA800]">
                    {formatUsd(svc.basePriceUsd)}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#00D4FF]">
                  <span>Inspect</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </LuxuryCard>
          </Link>
        ))}
      </div>
    </div>
  );
}
