import type { Metadata } from "next";
import { ShieldCheck, Zap, SearchCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import { AuditFormClient } from "@/components/forms/AuditFormClient";

export const metadata: Metadata = {
  title: "Free Website Audit",
  description:
    "Run an instant technical, security header, latency, and SEO diagnostic on your website with SSL Logics.",
};

export default function FreeAuditPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Free Website Audit" }]} />

      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00D4FF]">
          Instant Technical Diagnostic
        </p>
        <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
          Free Website Security &amp; SEO Audit
        </h1>
        <p className="text-base text-[#F4F7FC]/75">
          Inspect your live TTFB response speed, HTTPS posture, core metadata tags, and HTTP security headers in seconds.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {[
          { icon: Zap, title: "TTFB & Status", desc: "Measures real-time server latency and redirect hygiene." },
          { icon: SearchCheck, title: "SEO Signals", desc: "Verifies title, description, H1 structure, and mobile viewport." },
          { icon: ShieldCheck, title: "Security Headers", desc: "Audits CSP, HSTS, nosniff, and clickjacking defenses." },
        ].map((item) => (
          <LuxuryCard key={item.title} tilt={false} className="space-y-2 p-5">
            <item.icon className="h-5 w-5 text-[#00D4FF]" />
            <h2 className="font-display text-base font-bold text-white">{item.title}</h2>
            <p className="text-xs text-white/70">{item.desc}</p>
          </LuxuryCard>
        ))}
      </div>

      <div className="mt-8">
        <AuditFormClient />
      </div>
    </div>
  );
}
