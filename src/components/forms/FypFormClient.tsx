"use client";

import { useState, type FormEvent } from "react";
import { GraduationCap, ArrowRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import { TurnstileField } from "@/components/ui/TurnstileField";
import { useMotionStore } from "@/three/clock";

export function FypFormClient() {
  const triggerRocketLaunch = useMotionStore((s) => s.triggerRocketLaunch);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    university: "",
    degreeLevel: "BS / Undergraduate",
    domain: "AI & Machine Learning",
    topicTitle: "",
    deadline: "",
    notes: "",
  });
  const [turnstileToken, setTurnstileToken] = useState("dev-turnstile-pass");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/fyp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, turnstileToken }),
      });
      const json = await res.json();
      if (!json.ok) {
        toast.error(json.error?.message || "Please verify all fields.");
      } else {
        setDone(true);
        toast.success("FYP mentorship inquiry received!");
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
      <LuxuryCard tilt={false} className="space-y-4 border-emerald-400/35 p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
        <h3 className="font-display text-2xl font-bold text-white">Mentorship Inquiry Logged</h3>
        <p className="text-sm text-[#F4F7FC]/75">
          Our academic engineering mentor will review your topic and contact you via email or WhatsApp within 24 hours.
        </p>
        <button type="button" onClick={() => setDone(false)} className="btn-ghost px-5 py-2.5 text-sm">
          Submit Another Topic
        </button>
      </LuxuryCard>
    );
  }

  return (
    <LuxuryCard tilt={false} className="p-7 sm:p-8">
      <div className="mb-6 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#00D4FF]">
        <GraduationCap className="h-4 w-4 text-[#FFA800]" />
        <span>Mentorship Intake</span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            required
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="Full Name *"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#00D4FF] focus:outline-none"
          />
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="University or Personal Email *"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#00D4FF] focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="tel"
            required
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="WhatsApp / Phone Number *"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#00D4FF] focus:outline-none"
          />
          <input
            type="text"
            required
            value={form.university}
            onChange={(e) => setForm({ ...form, university: e.target.value })}
            placeholder="University / Institution *"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#00D4FF] focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <select
            value={form.degreeLevel}
            onChange={(e) => setForm({ ...form, degreeLevel: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-[#0B1A42] px-4 py-3 text-sm text-white focus:border-[#00D4FF] focus:outline-none"
          >
            <option>BS / Undergraduate</option>
            <option>MS / MPhil Thesis</option>
            <option>PhD Research</option>
          </select>

          <select
            value={form.domain}
            onChange={(e) => setForm({ ...form, domain: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-[#0B1A42] px-4 py-3 text-sm text-white focus:border-[#00D4FF] focus:outline-none"
          >
            <option>AI &amp; Machine Learning</option>
            <option>Full-Stack Web / SaaS</option>
            <option>Mobile App &amp; IoT</option>
            <option>Data Engineering &amp; BI</option>
            <option>Cybersecurity &amp; Cloud</option>
          </select>

          <input
            type="text"
            value={form.deadline}
            onChange={(e) => setForm({ ...form, deadline: e.target.value })}
            placeholder="Target Defense Month"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#00D4FF] focus:outline-none"
          />
        </div>

        <input
          type="text"
          required
          value={form.topicTitle}
          onChange={(e) => setForm({ ...form, topicTitle: e.target.value })}
          placeholder="Proposed FYP / Thesis Topic Title *"
          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#00D4FF] focus:outline-none"
        />

        <textarea
          rows={4}
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          placeholder="Share current progress, tech stack, or specific mentoring goals..."
          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#00D4FF] focus:outline-none"
        />

        <TurnstileField onToken={setTurnstileToken} />

        <button
          type="submit"
          disabled={submitting}
          className="btn-luxury w-full py-3.5 text-sm disabled:opacity-60"
        >
          <span>{submitting ? "Submitting..." : "Request Mentorship Roadmap"}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </LuxuryCard>
  );
}
