"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Copy, Check, Ticket } from "lucide-react";
import { toast } from "sonner";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import { TurnstileField } from "@/components/ui/TurnstileField";
import { useMotionStore } from "@/three/clock";

export function SupportFormClient() {
  const triggerRocketLaunch = useMotionStore((s) => s.triggerRocketLaunch);
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    priority: "MEDIUM",
    message: "",
  });
  const [turnstileToken, setTurnstileToken] = useState("dev-turnstile-pass");
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<{ code: string; accessPath: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, turnstileToken }),
      });
      const json = await res.json();
      if (!json.ok) {
        toast.error(json.error?.message || "Could not create ticket");
      } else {
        setCreated({ code: json.data.code, accessPath: json.data.accessPath });
        toast.success(`Support ticket ${json.data.code} opened!`);
        triggerRocketLaunch();
      }
    } catch {
      toast.error("Network error");
    } finally {
      setSubmitting(false);
    }
  };

  const fullUrl =
    created && typeof window !== "undefined"
      ? `${window.location.origin}${created.accessPath}`
      : created?.accessPath || "";

  const copyLink = async () => {
    if (!fullUrl) return;
    await navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    toast.success("Private ticket link copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  if (created) {
    return (
      <LuxuryCard tilt={false} className="space-y-5 border-[#00D4FF]/40 p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#006BFF]/25 text-[#00D4FF]">
            <Ticket className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#FFA800]">
              Ticket Opened
            </p>
            <h3 className="font-display text-2xl font-bold text-white">{created.code}</h3>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-[#F4F7FC]/80">
          Bookmark your private secret link below to check status and exchange replies with our engineers. No account is required—keep this link private.
        </p>

        <div className="flex flex-col gap-2 rounded-xl border border-white/15 bg-[#050D26]/80 p-3 sm:flex-row sm:items-center">
          <code className="flex-1 truncate text-xs text-[#00D4FF]">{fullUrl}</code>
          <button
            type="button"
            onClick={copyLink}
            className="btn-ghost shrink-0 px-3.5 py-2 text-xs"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? "Copied" : "Copy Link"}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link href={created.accessPath} className="btn-luxury px-6 py-3 text-sm">
            <span>Open Ticket Thread</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <button type="button" onClick={() => setCreated(null)} className="btn-ghost px-5 py-3 text-sm">
            Open Another Ticket
          </button>
        </div>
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
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your Name *"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#00D4FF] focus:outline-none"
          />
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Email Address *"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#00D4FF] focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <input
            type="text"
            required
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="Ticket Subject *"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#00D4FF] focus:outline-none sm:col-span-2"
          />
          <select
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-[#0B1A42] px-4 py-3 text-sm text-white focus:border-[#00D4FF] focus:outline-none"
          >
            <option value="LOW">Priority: Low</option>
            <option value="MEDIUM">Priority: Medium</option>
            <option value="HIGH">Priority: High</option>
            <option value="URGENT">Priority: Urgent</option>
          </select>
        </div>

        <textarea
          rows={5}
          required
          minLength={10}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Describe the issue, affected URL, or steps to reproduce *"
          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#00D4FF] focus:outline-none"
        />

        <TurnstileField onToken={setTurnstileToken} />

        <button
          type="submit"
          disabled={submitting}
          className="btn-luxury w-full py-3.5 text-sm disabled:opacity-60"
        >
          <span>{submitting ? "Creating Ticket..." : "Open Support Ticket"}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </LuxuryCard>
  );
}
