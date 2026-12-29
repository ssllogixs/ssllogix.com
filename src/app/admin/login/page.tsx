"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, ArrowRight, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const json = await res.json();
      if (!json.ok) {
        const msg = json.error?.message || "Invalid password";
        setError(msg);
        toast.error(msg);
      } else {
        toast.success("Authenticated");
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError("Network error while signing in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#050D26] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0B1A42]/90 p-8 shadow-2xl">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0033A8]/60 text-[#00D4FF]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-white">
            SSL Logics Admin
          </h1>
          <p className="mt-1 text-xs text-white/60">
            Single-administrator password console · 8h HttpOnly session
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-password" className="mb-1.5 block text-xs font-semibold text-white/80">
              Administrator Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoFocus
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password..."
              className="w-full rounded-xl border border-white/15 bg-[#050D26] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#00D4FF] focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-red-400/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !password}
            className="btn-luxury w-full py-3 text-sm disabled:opacity-60"
          >
            <span>{loading ? "Verifying..." : "Sign In to Dashboard"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-white/50">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#00D4FF]" />
            <span>Argon2id + Rate Limited</span>
          </span>
          <Link href="/" className="hover:text-[#00D4FF]">
            ← Back to Site
          </Link>
        </div>
      </div>
    </div>
  );
}
