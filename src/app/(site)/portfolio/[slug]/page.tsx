import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { getPublishedCaseStudyBySlug } from "@/server/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import { MarkdownView } from "@/components/ui/MarkdownView";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await getPublishedCaseStudyBySlug(slug);
  if (!item) return { title: "Case Study Not Found" };
  return { title: item.title, description: item.summary };
}

export default async function CaseStudyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await getPublishedCaseStudyBySlug(slug);
  if (!item) notFound();

  const results = Array.isArray(item.results)
    ? (item.results as Array<{ label: string; value: string }>)
    : [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Portfolio", href: "/portfolio" },
          { label: item.title },
        ]}
      />

      <div className="space-y-4">
        <span className="inline-flex rounded-full bg-[#FF5A00]/20 px-4 py-1 text-xs font-bold text-[#FFA800]">
          {item.headlineMetric}
        </span>
        <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">{item.title}</h1>
        <p className="text-sm text-white/65">Client: {item.clientName}</p>
        <p className="text-lg text-[#F4F7FC]/80">{item.summary}</p>
      </div>

      {results.length > 0 && (
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {results.map((r, i) => (
            <LuxuryCard key={i} tilt={false} className="text-center">
              <p className="font-display text-3xl font-extrabold text-gradient-luxury">{r.value}</p>
              <p className="mt-1 text-xs text-white/70">{r.label}</p>
            </LuxuryCard>
          ))}
        </div>
      )}

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <LuxuryCard tilt={false} className="p-7">
          <h2 className="font-display text-xl font-bold text-[#FFA800]">The Challenge</h2>
          <div className="mt-3">
            <MarkdownView content={item.challenge} />
          </div>
        </LuxuryCard>
        <LuxuryCard tilt={false} className="p-7">
          <h2 className="font-display text-xl font-bold text-[#00D4FF]">The Architecture</h2>
          <div className="mt-3">
            <MarkdownView content={item.solution} />
          </div>
        </LuxuryCard>
      </div>

      {item.serviceSlugs.length > 0 && (
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <span className="text-xs font-bold uppercase tracking-wider text-white/60">
            Services Used:
          </span>
          {item.serviceSlugs.map((s) => (
            <Link
              key={s}
              href={`/services/${s}`}
              className="rounded-full border border-[#00D4FF]/30 bg-[#00D4FF]/10 px-4 py-1.5 text-xs font-semibold text-[#00D4FF] hover:bg-[#00D4FF]/20"
            >
              {s}
            </Link>
          ))}
        </div>
      )}

      <div className="mt-12 text-center">
        <Link href="/pricing" className="btn-luxury px-7 py-3.5 text-sm">
          <span>Build a Similar Outcome</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
