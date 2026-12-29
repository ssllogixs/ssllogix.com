import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedFaqs } from "@/server/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { JsonLd } from "@/components/ui/JsonLd";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "Clear answers on SSL Logics pricing, IP ownership, delivery timelines, FYP mentorship, and support.",
};

export default async function FaqPage() {
  const faqs = await getPublishedFaqs();

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      {faqs.length > 0 && <JsonLd data={faqJsonLd} />}
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "FAQ" }]} />

      <div className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00D4FF]">
          Knowledge Base
        </p>
        <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
          Frequently Asked Questions
        </h1>
      </div>

      <div className="mt-10 space-y-4">
        {faqs.map((f) => (
          <details
            key={f.id}
            className="group rounded-2xl border border-white/10 bg-[#0B1A42]/75 p-6 backdrop-blur-xl open:border-[#00D4FF]/40"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-bold text-white">
              <span>{f.question}</span>
              <span className="text-xs font-normal uppercase tracking-wider text-[#FFA800]">
                {f.category}
              </span>
            </summary>
            <p className="mt-4 text-sm leading-relaxed text-[#F4F7FC]/80">{f.answer}</p>
          </details>
        ))}
      </div>

      <div className="mt-12 rounded-3xl border border-white/10 bg-[#0B1A42]/70 p-8 text-center">
        <p className="font-display text-xl font-bold text-white">Still have a specific question?</p>
        <p className="mt-2 text-sm text-white/70">
          Use the AI Concierge widget in the corner or message our engineering desk directly.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link href="/contact" className="btn-luxury px-6 py-2.5 text-sm">
            Contact Us
          </Link>
          <Link href="/support" className="btn-ghost px-6 py-2.5 text-sm">
            Open Ticket
          </Link>
        </div>
      </div>
    </div>
  );
}
