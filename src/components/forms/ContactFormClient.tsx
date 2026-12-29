"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import { TurnstileField } from "@/components/ui/TurnstileField";
import { useMotionStore } from "@/three/clock";

export function ContactFormClient() {
  const searchParams = useSearchParams();
  const triggerRocketLaunch = useMotionStore((s) => s.triggerRocketLaunch);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    company: "",
    message: "",
  });
  const [turnstileToken, setTurnstileToken] = useState("dev-turnstile-pass");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  // Handle newsletter unsubscribe link cleanly if present
  useEffect(() => {
    const unsub = searchParams.get("unsubscribe");
    if (!unsub) return;
    fetch("/api/newsletter/unsubscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: unsub }),
    })
      .then((r) => r.json())
      .then((json) => {
        if (json.ok) toast.success(`Unsubscribed ${json.data.email} from dispatches.`);
      })
      .catch(() => {});
  }, [searchParams]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, turnstileToken }),
      });
      const json = await res.json();
      if (!json.ok) {
        toast.error(json.error?.message || "Please check your entries");
      } else {
        setSent(true);
        toast.success("Message dispatched to SSL Logics!");
        triggerRocketLaunch();
      }
    } catch {
      toast.error("Network error");
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <LuxuryCard tilt={false} className="space-y-4 border-emerald-400/35 p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
        <h3 className="font-display text-2xl font-bold text-white">Message Received</h3>
        <p className="text-sm text-[#F4F7FC]/75">
          Thank you, {form.fullName}. A senior partner at SSL Logics will reply to <strong>{form.email}</strong> shortly.
        </p>
        <button
          type="button"
          onClick={() => {
            setSent(false);
            setForm({ fullName: "", email: "", phone: "", company: "", message: "" });
          }}
          className="btn-ghost px-5 py-2.5 text-sm"
        >
          Send Another Message
        </button>
      </LuxuryCard>
    );
  }

  return (
    <LuxuryCard tilt={false} className="p-7 sm:p-8">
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
            placeholder="Work Email *"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#00D4FF] focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="Phone / WhatsApp"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#00D4FF] focus:outline-none"
          />
          <input
            type="text"
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            placeholder="Company / Organization"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#00D4FF] focus:outline-none"
          />
        </div>

        <textarea
          rows={5}
          required
          minLength={10}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Tell us about your project, goals, or technical challenge *"
          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#00D4FF] focus:outline-none"
        />

        <TurnstileField onToken={setTurnstileToken} />

        <button
          type="submit"
          disabled={submitting}
          className="btn-luxury w-full py-3.5 text-sm disabled:opacity-60"
        >
          <span>{submitting ? "Sending..." : "Send Direct Inquiry"}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </LuxuryCard>
  );
}
