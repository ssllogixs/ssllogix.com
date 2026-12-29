import type { Metadata } from "next";
import { CheckCircle2, Sparkles } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import { FypFormClient } from "@/components/forms/FypFormClient";

export const metadata: Metadata = {
  title: "FYP & Thesis Mentorship",
  description:
    "Senior-led engineering mentorship, system architecture, AI modeling, and defense coaching for university FYP and graduate thesis students.",
};

const PILLARS = [
  "Topic scoping, literature gap analysis & feasible system architecture",
  "Weekly technical code reviews across Next.js, Python, PyTorch, and SQL",
  "Dataset curation, experiment design, ablation metrics & evaluation rigor",
  "Thesis technical documentation coaching & live defense presentation prep",
];

export default function FypAssistancePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "FYP & Thesis Mentorship" }]} />

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#00D4FF]/30 bg-[#0B1A42]/80 px-3.5 py-1 text-xs font-semibold text-[#00D4FF]">
            <Sparkles className="h-3.5 w-3.5 text-[#FFA800]" />
            <span>Academic Engineering Mentorship</span>
          </div>
          <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
            Build a Distinction-Grade FYP or Thesis
          </h1>
          <p className="text-base leading-relaxed text-[#F4F7FC]/75">
            Work directly with senior practitioners to architect real software and AI prototypes—designed for genuine mastery and confident defense.
          </p>

          <LuxuryCard tilt={false} className="space-y-3.5 p-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FFA800]">
              How Mentorship Works
            </p>
            <ul className="space-y-3 text-sm text-[#F4F7FC]/85">
              {PILLARS.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00D4FF]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </LuxuryCard>
        </div>

        <div className="lg:col-span-7">
          <FypFormClient />
        </div>
      </div>
    </div>
  );
}
