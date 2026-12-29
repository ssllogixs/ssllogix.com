"use client";

import { useState, type FormEvent } from "react";
import { ShieldCheck, Globe, Gauge, AlertCircle, CheckCircle2, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import { TurnstileField } from "@/components/ui/TurnstileField";
import { useMotionStore } from "@/three/clock";
import type { AuditReport } from "@/server/safe-fetch";

export function AuditFormClient() {
  const triggerRocketLaunch = useMotionStore((s) => s.triggerRocketLaunch);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("dev-turnstile-pass");
  const [submitting, setSubmitting] = useState(false);
  const [report, setReport] = useState<AuditReport | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setReport(null);
    setFetchError(null);
    try {
      const normalizedUrl = /^https?:\/\//i.test(websiteUrl.trim())
        ? websiteUrl.trim()
        : `https://${websiteUrl.trim()}`;

      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName || "Website Owner",
          email,
          websiteUrl: normalizedUrl,
          turnstileToken,
        }),
      });
      const json = await res.json();
      if (!json.ok) {
        toast.error(json.error?.message || "Could not inspect URL");
      } else {
        setReport(json.data.report);
        setFetchError(json.data.fetchError);
        toast.success("Website audit completed & logged!");
        triggerRocketLaunch();
      }
    } catch {
      toast.error("Network error while running audit");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <LuxuryCard tilt={false} className="p-7 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your Name (optional)"
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#00D4FF] focus:outline-none"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Work Email *"
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#00D4FF] focus:outline-none"
            />
          </div>

          <input
            type="url"
            required
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            placeholder="https://yourcompany.com *"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#00D4FF] focus:outline-none"
          />

          <TurnstileField onToken={setTurnstileToken} />

          <button
            type="submit"
            disabled={submitting}
            className="btn-luxury w-full py-3.5 text-sm disabled:opacity-60"
          >
            <span>{submitting ? "Running Security & SEO Probe..." : "Run Instant Website Audit"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </LuxuryCard>

      {fetchError && (
        <LuxuryCard tilt={false} className="border-amber-400/35 bg-amber-500/10 p-6 text-sm text-amber-200">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">Automated fetch could not reach the URL directly</p>
              <p className="mt-1 text-xs text-amber-100/80">
                {fetchError}. Your request has still been logged for a manual engineer review.
              </p>
            </div>
          </div>
        </LuxuryCard>
      )}

      {report && (
        <LuxuryCard tilt={false} className="space-y-6 border-[#00D4FF]/40 p-7">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00D4FF]">
                Live Technical Snapshot
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold text-white break-all">
                {report.finalUrl}
              </h3>
            </div>
            <div className="flex h-20 w-20 flex-col items-center justify-center rounded-2xl border border-[#00D4FF]/40 bg-[#0033A8]/40">
              <span className="font-display text-3xl font-extrabold text-[#FFA800]">
                {report.score}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-white/60">/ 100</span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center gap-2 text-xs text-white/60">
                <Gauge className="h-4 w-4 text-[#00D4FF]" />
                <span>Response Time</span>
              </div>
              <p className="mt-1 font-display text-xl font-bold text-white">{report.latencyMs} ms</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center gap-2 text-xs text-white/60">
                <Globe className="h-4 w-4 text-[#00D4FF]" />
                <span>HTTP / TLS</span>
              </div>
              <p className="mt-1 font-display text-xl font-bold text-white">
                {report.statusCode} · {report.https ? "HTTPS" : "HTTP"}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center gap-2 text-xs text-white/60">
                <ShieldCheck className="h-4 w-4 text-[#00D4FF]" />
                <span>Security Headers</span>
              </div>
              <p className="mt-1 font-display text-xl font-bold text-white">
                {Object.values(report.securityHeaders).filter(Boolean).length} / 4 Present
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FFA800]">
              Priority Recommendations
            </p>
            {report.recommendations.length === 0 ? (
              <p className="flex items-center gap-2 text-sm text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                <span>Strong technical baseline detected across core checks!</span>
              </p>
            ) : (
              <ul className="space-y-2 text-sm text-[#F4F7FC]/85">
                {report.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-2 rounded-xl bg-white/5 px-3.5 py-2.5">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FFA800]" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </LuxuryCard>
      )}
    </div>
  );
}
