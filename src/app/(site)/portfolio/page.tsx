import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPublishedCaseStudies } from "@/server/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LuxuryCard } from "@/components/ui/LuxuryCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Portfolio & Case Studies",
  description: "Published engineering and digital growth case studies delivered by SSL Logics.",
};

export default async function PortfolioPage() {
  const cases = await getPublishedCaseStudies();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Portfolio" }]} />

      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#FFA800]">
          Verified Outcomes
        </p>
        <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
          Selected Case Studies
        </h1>
        <p className="text-base text-[#F4F7FC]/75">
          Real systems, measured impact, and architectural clarity across industries.
        </p>
      </div>

      {cases.length === 0 ? (
        <LuxuryCard tilt={false} className="mt-12 p-10 text-center">
          <p className="font-display text-xl font-bold text-white">
            Case Studies Publishing Soon
          </p>
          <p className="mx-auto mt-2 max-w-lg text-sm text-white/70">
            We publish only verified client outcomes. Publish case studies from the Admin Panel or contact us for a private architecture walkthrough.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/services" className="btn-luxury px-6 py-3 text-sm">
              Explore Services
            </Link>
            <Link href="/contact" className="btn-ghost px-6 py-3 text-sm">
              Request Private Deck
            </Link>
          </div>
        </LuxuryCard>
      ) : (
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {cases.map((c) => (
            <Link key={c.id} href={`/portfolio/${c.slug}`} className="group block">
              <LuxuryCard className="flex h-full flex-col justify-between p-7">
                <div>
                  <span className="inline-flex rounded-full bg-[#FF5A00]/20 px-3 py-1 text-xs font-bold text-[#FFA800]">
                    {c.headlineMetric}
                  </span>
                  <h2 className="mt-4 font-display text-2xl font-bold text-white group-hover:text-[#00D4FF]">
                    {c.title}
                  </h2>
                  <p className="mt-2 text-sm text-[#F4F7FC]/75">{c.summary}</p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-white/60">
                  <span>{c.clientName}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#00D4FF]">
                    Read Study <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </LuxuryCard>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
