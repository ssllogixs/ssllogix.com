import type { Metadata } from "next";
import { Suspense } from "react";
import { Mail, Phone, MessageCircle, Calendar, Clock, MapPin } from "lucide-react";
import { getSiteSettings } from "@/server/site-data";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import { ContactFormClient } from "@/components/forms/ContactFormClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description: "Start a direct conversation with SSL Logics via inquiry form, WhatsApp, or strategy call booking.",
};

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const whatsappClean = settings.contact.whatsappNumber.replace(/[^\d]/g, "");

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#FFA800]">
            Direct Access
          </p>
          <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
            Let&apos;s Architect Something Remarkable
          </h1>
          <p className="text-base text-[#F4F7FC]/75">
            Speak directly with an engineering lead—no layers of account managers.
          </p>

          <LuxuryCard tilt={false} className="space-y-4 p-6 text-sm">
            <div className="flex items-center gap-3 text-white/85">
              <Mail className="h-4 w-4 text-[#00D4FF]" />
              <span>{settings.contact.email}</span>
            </div>
            <div className="flex items-center gap-3 text-white/85">
              <Phone className="h-4 w-4 text-[#00D4FF]" />
              <span>{settings.contact.phone}</span>
            </div>
            <div className="flex items-center gap-3 text-white/85">
              <MapPin className="h-4 w-4 text-[#FFA800]" />
              <span>{settings.contact.location}</span>
            </div>
            <div className="flex items-center gap-3 text-white/70">
              <Clock className="h-4 w-4 text-[#FFA800]" />
              <span>{settings.contact.hours}</span>
            </div>

            <div className="flex flex-wrap gap-3 pt-3">
              {whatsappClean && (
                <a
                  href={`https://wa.me/${whatsappClean}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-electric px-5 py-2.5 text-xs"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp Now</span>
                </a>
              )}
              {settings.contact.bookingUrl && (
                <a
                  href={settings.contact.bookingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-ghost px-5 py-2.5 text-xs"
                >
                  <Calendar className="h-4 w-4 text-[#FFA800]" />
                  <span>Book Strategy Call</span>
                </a>
              )}
            </div>
          </LuxuryCard>
        </div>

        <div className="lg:col-span-7">
          <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-white/5" />}>
            <ContactFormClient />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
