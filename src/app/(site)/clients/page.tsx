import type { Metadata } from "next";
import { Star } from "lucide-react";
import { getPublishedTestimonials, getPublishedClientLogos } from "@/server/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import { TestimonialFormClient } from "@/components/forms/TestimonialFormClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Clients & Testimonials",
  description: "Verified client logos and reviews of SSL Logics software and growth engagements.",
};

export default async function ClientsPage() {
  const [testimonials, logos] = await Promise.all([
    getPublishedTestimonials(),
    getPublishedClientLogos(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Clients" }]} />

      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00D4FF]">
          Verified Proof
        </p>
        <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
          Clients &amp; Endorsements
        </h1>
        <p className="text-base text-[#F4F7FC]/75">
          We only showcase approved, real client feedback and partner organizations.
        </p>
      </div>

      {logos.length > 0 && (
        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {logos.map((logo) => (
            <LuxuryCard key={logo.id} tilt={false} className="flex items-center justify-center p-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logo.logoUrl}
                alt={logo.name}
                className="max-h-10 w-auto opacity-85 transition hover:opacity-100"
              />
            </LuxuryCard>
          ))}
        </div>
      )}

      {testimonials.length > 0 && (
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t) => (
            <LuxuryCard key={t.id} className="flex flex-col justify-between">
              <div>
                <div className="flex gap-1 text-[#FFA800]">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[#F4F7FC]/85">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <div className="mt-6 border-t border-white/10 pt-4">
                <p className="font-display text-sm font-bold text-white">{t.clientName}</p>
                <p className="text-xs text-white/60">
                  {t.role}, {t.company}
                </p>
              </div>
            </LuxuryCard>
          ))}
        </div>
      )}

      <div className="mt-14 max-w-3xl">
        <TestimonialFormClient />
      </div>
    </div>
  );
}
