"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { Upload, ArrowRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import { TurnstileField } from "@/components/ui/TurnstileField";
import { useMotionStore } from "@/three/clock";

export function CareerApplyFormClient({
  careerSlug,
  careerTitle,
}: {
  careerSlug: string;
  careerTitle: string;
}) {
  const triggerRocketLaunch = useMotionStore((s) => s.triggerRocketLaunch);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    portfolioUrl: "",
    coverNote: "",
  });
  const [fileKey, setFileKey] = useState("");
  const [uploading, setUploading] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("dev-turnstile-pass");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File must be under 10 MB.");
      return;
    }

    setUploading(true);
    try {
      const presignRes = await fetch("/api/uploads/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          mime: file.type,
          size: file.size,
          turnstileToken,
        }),
      });
      const presignJson = await presignRes.json();
      if (!presignJson.ok) {
        toast.error(presignJson.error?.message || "Upload storage not configured; you can still apply with a portfolio URL.");
        return;
      }

      const putRes = await fetch(presignJson.data.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!putRes.ok) {
        toast.error("Direct upload to storage failed");
        return;
      }
      setFileKey(presignJson.data.key);
      toast.success(`Uploaded ${file.name}`);
    } catch {
      toast.error("Could not upload file");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/careers/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          careerSlug,
          fileKey,
          turnstileToken,
        }),
      });
      const json = await res.json();
      if (!json.ok) {
        toast.error(json.error?.message || "Could not submit application");
      } else {
        setDone(true);
        toast.success("Application received!");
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
        <CheckCircle2 className="mx-auto h-11 w-11 text-emerald-400" />
        <h3 className="font-display text-2xl font-bold text-white">Application Received</h3>
        <p className="text-sm text-[#F4F7FC]/75">
          Thank you for applying for <strong>{careerTitle}</strong>. Our hiring team reviews every submission personally.
        </p>
      </LuxuryCard>
    );
  }

  return (
    <LuxuryCard tilt={false} className="p-7">
      <h3 className="font-display text-xl font-bold text-white">Apply for {careerTitle}</h3>
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            required
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="Full Name *"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white focus:border-[#00D4FF] focus:outline-none"
          />
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Email *"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white focus:border-[#00D4FF] focus:outline-none"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="Phone / WhatsApp"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white focus:border-[#00D4FF] focus:outline-none"
          />
          <input
            type="url"
            value={form.portfolioUrl}
            onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
            placeholder="Portfolio / GitHub / LinkedIn URL"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white focus:border-[#00D4FF] focus:outline-none"
          />
        </div>

        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-[#00D4FF]/35 bg-white/5 px-4 py-3 text-xs text-[#F4F7FC]/80 hover:bg-white/10">
          <span className="flex items-center gap-2">
            <Upload className="h-4 w-4 text-[#00D4FF]" />
            <span>
              {uploading
                ? "Uploading resume..."
                : fileKey
                ? `Uploaded: ${fileKey.split("/").pop()}`
                : "Upload Resume / CV (PDF, PNG, JPG — max 10 MB)"}
            </span>
          </span>
          <input
            type="file"
            accept=".pdf,image/png,image/jpeg,image/webp"
            onChange={handleFile}
            className="hidden"
          />
        </label>

        <textarea
          rows={4}
          value={form.coverNote}
          onChange={(e) => setForm({ ...form, coverNote: e.target.value })}
          placeholder="Tell us what you love building..."
          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white focus:border-[#00D4FF] focus:outline-none"
        />

        <TurnstileField onToken={setTurnstileToken} />

        <button
          type="submit"
          disabled={submitting || uploading}
          className="btn-luxury w-full py-3.5 text-sm disabled:opacity-60"
        >
          <span>{submitting ? "Submitting..." : "Submit Application"}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </LuxuryCard>
  );
}
