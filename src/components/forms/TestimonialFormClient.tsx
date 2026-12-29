"use client";

import { useState, type FormEvent } from "react";
import { Star, ArrowRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import { TurnstileField } from "@/components/ui/TurnstileField";
import { useMotionStore } from "@/three/clock";

export function TestimonialFormClient() {
  const triggerRocketLaunch = useMotionStore((s) => s.triggerRocketLaunch);
  const [form, setForm] = useState({
    clientName: "",
    role: "",
    company: "",
    rating: 5,
    quote: "",
  });
  const [turnstileToken, setTurnstileToken] = useState("dev-turnstile-pass");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, turnstileToken }),
      });
      const json = await res.json();
      if (!json.ok) {
        toast.error(json.error?.message || "Please verify your review");
      } else {
        setDone(true);
        toast.success("Thank you! Your review is queued for verification.");
        triggerRocketLaunch();
      }
    } catch {
      toast.error("Network error");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <LuxuryCard tilt={false} className="space-y-3 border-emerald-400/35 p-7 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
        <h3 className="font-display text-xl font-bold text-white">Review Submitted</h3>
        <p className="text-sm text-[#F4F7FC]/75">
          Once verified by our team, your endorsement will appear publicly on this page.
        </p>
      </LuxuryCard>
    );
  }

  return (
    <LuxuryCard tilt={false} className="p-7">
      <h3 className="font-display text-xl font-bold text-white">Share Your Experience</h3>
      <p className="mt-1 text-xs text-white/60">
        Worked with SSL Logics? Submit a verified client review (published after approval).
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <input
            type="text"
            required
            value={form.clientName}
            onChange={(e) => setForm({ ...form, clientName: e.target.value })}
            placeholder="Your Name *"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-[#00D4FF] focus:outline-none"
          />
          <input
            type="text"
            required
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            placeholder="Role / Title *"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-[#00D4FF] focus:outline-none"
          />
          <input
            type="text"
            required
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            placeholder="Company *"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-[#00D4FF] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-white/60">Rating:</span>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setForm({ ...form, rating: n })}
              className="p-1"
              aria-label={`Rate ${n} stars`}
            >
              <Star
                className={`h-5 w-5 ${
                  n <= form.rating ? "fill-[#FFA800] text-[#FFA800]" : "text-white/25"
                }`}
              />
            </button>
          ))}
        </div>

        <textarea
          rows={4}
          required
          minLength={15}
          value={form.quote}
          onChange={(e) => setForm({ ...form, quote: e.target.value })}
          placeholder="Describe the project outcome and working with our team *"
          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white focus:border-[#00D4FF] focus:outline-none"
        />

        <TurnstileField onToken={setTurnstileToken} />

        <button
          type="submit"
          disabled={submitting}
          className="btn-luxury px-6 py-3 text-sm disabled:opacity-60"
        >
          <span>{submitting ? "Submitting..." : "Submit Review"}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </LuxuryCard>
  );
}
