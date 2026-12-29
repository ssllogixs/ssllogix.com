"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Mail, MessageCircle, Calendar } from "lucide-react";
import { toast } from "sonner";
import { useMotionStore } from "@/three/clock";
import type { SiteSettingsMap } from "@/server/site-data";

interface FooterProps {
  settings: SiteSettingsMap;
  counts: {
    caseStudies: number;
    posts: number;
    testimonials: number;
    clients: number;
    careers: number;
  };
}

export function Footer({ settings, counts }: FooterProps) {
  const triggerRocketLaunch = useMotionStore((s) => s.triggerRocketLaunch);
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), turnstileToken: "dev-turnstile-pass" }),
      });
      const json = await res.json();
      if (!json.ok) {
        toast.error(json.error?.message || "Could not subscribe");
      } else {
        toast.success("Subscribed to SSL Logics dispatches!");
        setEmail("");
        triggerRocketLaunch();
      }
    } catch {
      toast.error("Network error while subscribing");
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappClean = settings.contact.whatsappNumber.replace(/[^\d]/g, "");

  return (
    <footer className="relative z-10 mt-24 border-t border-white/10 bg-[#050D26]/90 backdrop-blur-2xl">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand & Newsletter */}
          <div className="space-y-6 lg:col-span-5">
            <Link href="/" className="inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={settings.brand.logoLightUrl || "/brand/ssl-logics-light.svg"}
                alt={settings.brand.name}
                className="h-10 w-auto"
              />
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-[#F4F7FC]/70">
              {settings.footer.tagline}
            </p>

            {/* Module 17: Newsletter */}
            <form onSubmit={handleSubscribe} className="max-w-md space-y-2.5">
              <label
                htmlFor="footer-newsletter"
                className="block text-xs font-semibold uppercase tracking-[0.18em] text-[#00D4FF]"
              >
                Engineering &amp; Growth Dispatches
              </label>
              <div className="flex gap-2">
                <input
                  id="footer-newsletter"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-[#00D4FF] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-luxury shrink-0 px-5 py-2.5 text-sm disabled:opacity-60"
                >
                  <span>{submitting ? "..." : "Join"}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          </div>

          {/* Capabilities */}
          <div className="space-y-3 lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#FFA800]">
              Capabilities
            </h3>
            <ul className="space-y-2 text-sm text-[#F4F7FC]/75">
              <li><Link href="/what-we-do" className="hover:text-[#00D4FF]">What We Do</Link></li>
              <li><Link href="/services" className="hover:text-[#00D4FF]">All 20 Services</Link></li>
              <li><Link href="/pricing" className="hover:text-[#00D4FF]">Quote Estimator</Link></li>
              <li><Link href="/free-audit" className="hover:text-[#00D4FF]">Free Website Audit</Link></li>
              <li><Link href="/fyp-assistance" className="hover:text-[#00D4FF]">FYP &amp; Thesis</Link></li>
            </ul>
          </div>

          {/* Studio */}
          <div className="space-y-3 lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#FFA800]">
              Studio
            </h3>
            <ul className="space-y-2 text-sm text-[#F4F7FC]/75">
              <li><Link href="/about" className="hover:text-[#00D4FF]">About Us</Link></li>
              {counts.caseStudies > 0 && (
                <li><Link href="/portfolio" className="hover:text-[#00D4FF]">Case Studies</Link></li>
              )}
              {(counts.testimonials > 0 || counts.clients > 0) && (
                <li><Link href="/clients" className="hover:text-[#00D4FF]">Clients &amp; Reviews</Link></li>
              )}
              {counts.posts > 0 && (
                <li><Link href="/blog" className="hover:text-[#00D4FF]">Insights &amp; Blog</Link></li>
              )}
              {counts.careers > 0 && (
                <li><Link href="/careers" className="hover:text-[#00D4FF]">Careers</Link></li>
              )}
              <li><Link href="/faq" className="hover:text-[#00D4FF]">FAQ</Link></li>
              <li><Link href="/support" className="hover:text-[#00D4FF]">Support Tickets</Link></li>
            </ul>
          </div>

          {/* Direct Channels */}
          <div className="space-y-3 lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#FFA800]">
              Direct Channels
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F4F7FC]/75">
              <li>
                <Link href="/contact" className="inline-flex items-center gap-2 hover:text-[#00D4FF]">
                  <Mail className="h-4 w-4 text-[#00D4FF]" />
                  <span>{settings.contact.email}</span>
                </Link>
              </li>
              {whatsappClean && (
                <li>
                  <a
                    href={`https://wa.me/${whatsappClean}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 hover:text-[#00D4FF]"
                  >
                    <MessageCircle className="h-4 w-4 text-emerald-400" />
                    <span>WhatsApp Concierge</span>
                  </a>
                </li>
              )}
              {settings.contact.bookingUrl && (
                <li>
                  <a
                    href={settings.contact.bookingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 hover:text-[#00D4FF]"
                  >
                    <Calendar className="h-4 w-4 text-[#FFA800]" />
                    <span>Book Strategy Call</span>
                  </a>
                </li>
              )}
            </ul>
            <p className="pt-2 text-xs text-white/45">{settings.contact.hours}</p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/50 sm:flex-row">
          <p>© {new Date().getFullYear()} {settings.footer.copyright}</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white">Terms of Service</Link>
            <Link href="/cookies" className="hover:text-white">Cookie Policy</Link>
            <Link href="/admin" className="text-white/35 hover:text-[#00D4FF]">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
