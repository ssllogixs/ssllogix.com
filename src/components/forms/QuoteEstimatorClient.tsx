"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Check, Calculator, Sparkles, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { cn, formatUsd, SERVICE_CATEGORY_LABELS } from "@/lib/utils";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import { TurnstileField } from "@/components/ui/TurnstileField";
import { useMotionStore } from "@/three/clock";
import type { PricingConfig, QuoteEstimateResult } from "@/server/pricing";

interface ServiceOption {
  slug: string;
  name: string;
  category: string;
  basePriceUsd: number;
}

export function QuoteEstimatorClient({
  services,
  pricingConfig,
  initialServiceSlug,
}: {
  services: ServiceOption[];
  pricingConfig: PricingConfig;
  initialServiceSlug?: string;
}) {
  const triggerRocketLaunch = useMotionStore((s) => s.triggerRocketLaunch);
  const [selected, setSelected] = useState<string[]>(
    initialServiceSlug && services.some((s) => s.slug === initialServiceSlug)
      ? [initialServiceSlug]
      : services[0]
      ? [services[0].slug]
      : []
  );
  const [tier, setTier] = useState<string>(Object.keys(pricingConfig.tiers)[0] || "starter");
  const [timeline, setTimeline] = useState<string>("standard");
  const [estimate, setEstimate] = useState<QuoteEstimateResult | null>(null);
  const [calculating, setCalculating] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("dev-turnstile-pass");
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const toggleSlug = (slug: string) => {
    setSelected((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  useEffect(() => {
    if (!selected.length) {
      setEstimate(null);
      return;
    }
    const ctrl = new AbortController();
    const timer = window.setTimeout(async () => {
      setCalculating(true);
      try {
        const res = await fetch("/api/quotes/estimate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ serviceSlugs: selected, tier, timeline }),
          signal: ctrl.signal,
        });
        const json = await res.json();
        if (json.ok) setEstimate(json.data);
      } catch {
        // ignore abort
      } finally {
        setCalculating(false);
      }
    }, 120);
    return () => {
      window.clearTimeout(timer);
      ctrl.abort();
    };
  }, [selected, tier, timeline]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected.length) {
      toast.error("Please select at least one service.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          company,
          serviceSlugs: selected,
          tier,
          timeline,
          message,
          turnstileToken,
        }),
      });
      const json = await res.json();
      if (!json.ok) {
        toast.error(json.error?.message || "Could not submit quote request");
      } else {
        setSubmittedId(json.data.id);
        toast.success("Custom quote request received!");
        triggerRocketLaunch();
      }
    } catch {
      toast.error("Network error while submitting quote");
    } finally {
      setSubmitting(false);
    }
  };

  const categories = Object.keys(SERVICE_CATEGORY_LABELS).filter((cat) =>
    services.some((s) => s.category === cat)
  );

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Left: Configuration */}
      <div className="space-y-8 lg:col-span-7">
        <LuxuryCard tilt={false} className="space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00D4FF]">
              Step 1 · Select Capabilities
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-white">
              Choose Services to Scope
            </h2>
          </div>

          <div className="space-y-6">
            {categories.map((cat) => (
              <div key={cat} className="space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FFA800]">
                  {SERVICE_CATEGORY_LABELS[cat]}
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {services
                    .filter((s) => s.category === cat)
                    .map((svc) => {
                      const active = selected.includes(svc.slug);
                      return (
                        <button
                          key={svc.slug}
                          type="button"
                          onClick={() => toggleSlug(svc.slug)}
                          className={cn(
                            "flex items-center justify-between rounded-xl border px-3.5 py-3 text-left text-sm transition",
                            active
                              ? "border-[#00D4FF] bg-[#006BFF]/20 text-white shadow-[0_0_24px_-8px_rgba(0,212,255,0.6)]"
                              : "border-white/10 bg-white/5 text-[#F4F7FC]/75 hover:border-white/25 hover:text-white"
                          )}
                        >
                          <span className="flex items-center gap-2 font-medium">
                            <span
                              className={cn(
                                "flex h-4 w-4 items-center justify-center rounded border text-[10px]",
                                active
                                  ? "border-[#00D4FF] bg-[#00D4FF] text-[#050D26]"
                                  : "border-white/30"
                              )}
                            >
                              {active && <Check className="h-3 w-3" />}
                            </span>
                            <span>{svc.name}</span>
                          </span>
                          <span className="text-xs text-[#FFA800]">
                            {formatUsd(svc.basePriceUsd)}
                          </span>
                        </button>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>
        </LuxuryCard>

        {/* Tier & Timeline */}
        <LuxuryCard tilt={false} className="space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00D4FF]">
              Step 2 · Engagement Tier &amp; Delivery Pace
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {Object.entries(pricingConfig.tiers).map(([key, t]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTier(key)}
                className={cn(
                  "rounded-2xl border p-4 text-left transition",
                  tier === key
                    ? "border-[#FFA800] bg-[#FF5A00]/15 text-white"
                    : "border-white/10 bg-white/5 text-[#F4F7FC]/75 hover:border-white/25"
                )}
              >
                <p className="font-display text-base font-bold">{t.label}</p>
                <p className="mt-1 text-xs text-white/60">{t.description || `${t.multiplier}× scope`}</p>
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {Object.entries(pricingConfig.timelines).map(([key, tl]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTimeline(key)}
                className={cn(
                  "rounded-2xl border p-4 text-left transition",
                  timeline === key
                    ? "border-[#00D4FF] bg-[#00D4FF]/15 text-white"
                    : "border-white/10 bg-white/5 text-[#F4F7FC]/75 hover:border-white/25"
                )}
              >
                <p className="font-display text-sm font-bold">{tl.label}</p>
                <p className="mt-1 text-xs text-white/55">{tl.multiplier}× pace</p>
              </button>
            ))}
          </div>
        </LuxuryCard>
      </div>

      {/* Right: Live Estimate & Lock-In Form */}
      <div className="lg:col-span-5">
        <div className="sticky top-28 space-y-6">
          <LuxuryCard tilt={false} className="border-[#00D4FF]/35">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#FFA800]">
              <Calculator className="h-4 w-4" />
              <span>Estimated Investment Range</span>
            </div>

            {estimate ? (
              <div className="mt-4 space-y-3">
                <p className="font-display text-3xl font-extrabold text-gradient-luxury sm:text-4xl">
                  {formatUsd(estimate.estimatedLowUsd)} – {formatUsd(estimate.estimatedHighUsd)}
                </p>
                <p className="text-xs text-white/60">
                  {estimate.services.length} service(s) · {tier} tier ({estimate.tierMultiplier}×) ·{" "}
                  {timeline} pace ({estimate.timelineMultiplier}×){calculating ? " · updating..." : ""}
                </p>
              </div>
            ) : (
              <p className="mt-4 text-sm text-white/60">
                Select at least one service to calculate your live estimate range.
              </p>
            )}

            <hr className="my-6 border-white/10" />

            {submittedId ? (
              <div className="space-y-3 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-5 text-sm">
                <p className="font-display text-lg font-bold text-emerald-300">
                  Proposal Request Logged
                </p>
                <p className="text-[#F4F7FC]/80">
                  Reference <code className="text-[#00D4FF]">{submittedId}</code>. Our engineering
                  lead will send a milestone breakdown to <strong>{email}</strong> shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedId(null)}
                  className="btn-ghost px-4 py-2 text-xs"
                >
                  Configure Another Quote
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#00D4FF]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Lock in a formal milestone proposal</span>
                </p>

                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full Name *"
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-[#00D4FF] focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Work Email *"
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-[#00D4FF] focus:outline-none"
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Company (optional)"
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-[#00D4FF] focus:outline-none"
                  />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone / WhatsApp"
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-[#00D4FF] focus:outline-none"
                  />
                </div>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Briefly describe goals, integrations, or target launch date..."
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-[#00D4FF] focus:outline-none"
                />

                <TurnstileField onToken={setTurnstileToken} />

                <button
                  type="submit"
                  disabled={submitting || !selected.length}
                  className="btn-luxury w-full py-3 text-sm disabled:opacity-50"
                >
                  <span>{submitting ? "Transmitting..." : "Request Formal Proposal"}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </LuxuryCard>
        </div>
      </div>
    </div>
  );
}
