import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPublishedServices } from "@/server/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { SERVICE_CATEGORY_PILLARS } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "What We Do",
  description: "Explore the five engineering, AI, growth, security, and creative pillars of SSL Logics.",
};

export default async function WhatWeDoPage() {
  const services = await getPublishedServices();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "What We Do" }]} />

      <div className="max-w-3xl space-y-4">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00D4FF]">
          Studio Architecture
        </p>
        <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
          Five Pillars of Full-Stack Digital Craft
        </h1>
        <p className="text-base leading-relaxed text-[#F4F7FC]/75">
          Every pillar combines senior engineering discipline with luxury visual execution and clear commercial outcomes.
        </p>
      </div>

      <div className="mt-14 space-y-12">
        {SERVICE_CATEGORY_PILLARS.map((pillar, idx) => {
          const matching = services.filter((s) =>
            pillar.key === "CREATIVE_CONTENT"
              ? s.category === "CREATIVE_CONTENT" || s.category === "ACADEMIC"
              : s.category === pillar.key
          );
          return (
            <section key={pillar.anchor} id={pillar.anchor} className="scroll-mt-28">
              <LuxuryCard tilt={false} className="p-8 sm:p-10">
                <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
                  <div className="max-w-2xl space-y-2">
                    <span className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#FFA800]">
                      Pillar 0{idx + 1} · {pillar.scene} scene
                    </span>
                    <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                      {pillar.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-[#F4F7FC]/75">
                      {pillar.description}
                    </p>
                  </div>
                  <Link href="/pricing" className="btn-electric shrink-0 px-5 py-2.5 text-xs">
                    <span>Estimate This Pillar</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {matching.length > 0 && (
                  <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {matching.map((svc) => (
                      <Link
                        key={svc.id}
                        href={`/services/${svc.slug}`}
                        className="group flex items-start gap-3 rounded-2xl border border-white/10 bg-[#050D26]/65 p-4 transition hover:border-[#00D4FF]/45 hover:bg-[#0B1A42]/80"
                      >
                        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0033A8]/45 text-[#00D4FF] group-hover:bg-[#006BFF] group-hover:text-white">
                          <ServiceIcon name={svc.icon} className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-display text-sm font-bold text-white group-hover:text-[#00D4FF]">
                            {svc.name}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-white/65">
                            {svc.shortPitch}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </LuxuryCard>
            </section>
          );
        })}
      </div>
    </div>
  );
}
