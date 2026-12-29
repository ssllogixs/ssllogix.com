import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin, Briefcase } from "lucide-react";
import { getPublishedCareers } from "@/server/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LuxuryCard } from "@/components/ui/LuxuryCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Careers",
  description: "Open engineering, AI, design, and growth roles at SSL Logics.",
};

export default async function CareersPage() {
  const jobs = await getPublishedCareers();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Careers" }]} />

      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00D4FF]">
          Join SSL Logics
        </p>
        <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
          Build Flagship Systems With Craft
        </h1>
        <p className="text-base text-[#F4F7FC]/75">
          We hire builders who care deeply about clean architecture, measurable impact, and luxury polish.
        </p>
      </div>

      {jobs.length === 0 ? (
        <LuxuryCard tilt={false} className="mt-12 p-10 text-center">
          <p className="font-display text-xl font-bold text-white">No Open Positions Right Now</p>
          <p className="mt-2 text-sm text-white/70">
            Send an open introduction through our contact page and we will reach out when a matching seat opens.
          </p>
          <Link href="/contact" className="btn-luxury mt-6 inline-flex px-6 py-3 text-sm">
            Introduce Yourself
          </Link>
        </LuxuryCard>
      ) : (
        <div className="mt-12 space-y-4">
          {jobs.map((job) => (
            <Link key={job.id} href={`/careers/${job.slug}`} className="group block">
              <LuxuryCard className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-display text-xl font-bold text-white group-hover:text-[#00D4FF]">
                    {job.title}
                  </h2>
                  <div className="mt-2 flex flex-wrap gap-4 text-xs text-white/65">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#00D4FF]" /> {job.location}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Briefcase className="h-3.5 w-3.5 text-[#FFA800]" /> {job.type}
                    </span>
                  </div>
                </div>
                <span className="btn-electric shrink-0 px-5 py-2.5 text-xs">
                  <span>View &amp; Apply</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </LuxuryCard>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
