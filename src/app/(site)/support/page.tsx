import type { Metadata } from "next";
import { ShieldCheck, KeyRound } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import { SupportFormClient } from "@/components/forms/SupportFormClient";

export const metadata: Metadata = {
  title: "Support Tickets",
  description: "Open a private support ticket with SSL Logics and track progress via your secret link—no account required.",
};

export default function SupportPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Support" }]} />

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00D4FF]">
            Zero-Friction Helpdesk
          </p>
          <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
            Support Ticket Desk
          </h1>
          <p className="text-base text-[#F4F7FC]/75">
            No portal password to remember. Submit your ticket and receive a private cryptographic tracking link for two-way replies.
          </p>

          <LuxuryCard tilt={false} className="space-y-3 p-6 text-xs text-white/75">
            <div className="flex items-start gap-2.5">
              <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-[#FFA800]" />
              <span>Your ticket URL includes a single-use generated secret token hashed with SHA-256 on our server.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#00D4FF]" />
              <span>SLA-managed maintenance clients receive priority triage directly from our on-call engineer.</span>
            </div>
          </LuxuryCard>
        </div>

        <div className="lg:col-span-7">
          <SupportFormClient />
        </div>
      </div>
    </div>
  );
}
