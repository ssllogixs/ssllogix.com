import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { getPublishedPageBySlug, getPublishedTeamMembers } from "@/server/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import { MarkdownView } from "@/components/ui/MarkdownView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description: "Meet the engineers, AI architects, and digital growth strategists behind SSL Logics.",
};

export default async function AboutPage() {
  const [page, team] = await Promise.all([
    getPublishedPageBySlug("about"),
    getPublishedTeamMembers(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About" }]} />

      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#FFA800]">
          The Studio
        </p>
        <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
          {page?.title || "About SSL Logics"}
        </h1>
      </div>

      <LuxuryCard tilt={false} className="mt-10 p-8 sm:p-10">
        <MarkdownView
          content={
            page?.content ||
            "SSL Logics is an independent engineering and digital growth studio building flagship web systems, custom ERPs, and applied AI workflows."
          }
        />
      </LuxuryCard>

      {team.length > 0 && (
        <section className="mt-16 space-y-6">
          <h2 className="font-display text-3xl font-bold text-white">Leadership &amp; Team</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((member) => (
              <LuxuryCard key={member.id} className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0033A8] to-[#00D4FF] font-display text-lg font-bold text-[#050D26]">
                    {member.name
                      .split(" ")
                      .map((w) => w[0])
                      .join("")
                      .slice(0, 2)}
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-white">{member.name}</h3>
                    <p className="text-xs text-[#00D4FF]">{member.role}</p>
                  </div>
                </div>
                {member.bio && <p className="text-sm text-[#F4F7FC]/75">{member.bio}</p>}
                {member.linkedinUrl && (
                  <a
                    href={member.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00D4FF] hover:text-[#FFA800]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>LinkedIn Profile</span>
                  </a>
                )}
              </LuxuryCard>
            ))}
          </div>
        </section>
      )}

      <div className="mt-14 flex flex-wrap gap-4">
        <Link href="/pricing" className="btn-luxury px-7 py-3.5 text-sm">
          <span>Start a Project</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link href="/careers" className="btn-ghost px-7 py-3.5 text-sm">
          Explore Careers
        </Link>
      </div>
    </div>
  );
}
