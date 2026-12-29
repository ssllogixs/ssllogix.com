import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MapPin, Briefcase } from "lucide-react";
import { getPublishedCareerBySlug } from "@/server/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import { MarkdownView } from "@/components/ui/MarkdownView";
import { CareerApplyFormClient } from "@/components/forms/CareerApplyFormClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const job = await getPublishedCareerBySlug(slug);
  if (!job) return { title: "Role Not Found" };
  return { title: `${job.title} — Careers` };
}

export default async function CareerDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const job = await getPublishedCareerBySlug(slug);
  if (!job) notFound();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Careers", href: "/careers" },
          { label: job.title },
        ]}
      />

      <div className="space-y-3">
        <h1 className="font-display text-4xl font-bold text-white">{job.title}</h1>
        <div className="flex flex-wrap gap-4 text-sm text-white/70">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-[#00D4FF]" /> {job.location}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Briefcase className="h-4 w-4 text-[#FFA800]" /> {job.type}
          </span>
        </div>
      </div>

      <LuxuryCard tilt={false} className="mt-8 p-8">
        <MarkdownView content={job.description} />
      </LuxuryCard>

      <div className="mt-10">
        <CareerApplyFormClient careerSlug={job.slug} careerTitle={job.title} />
      </div>
    </div>
  );
}
