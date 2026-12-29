import type { Metadata } from "next";
import { getPublishedPageBySlug } from "@/server/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import { MarkdownView } from "@/components/ui/MarkdownView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms governing use of the SSL Logics website and interactive tools.",
};

export default async function TermsPage() {
  const page = await getPublishedPageBySlug("terms");

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Terms of Service" }]} />
      <h1 className="font-display text-4xl font-bold text-white">
        {page?.title || "Terms of Service"}
      </h1>
      <LuxuryCard tilt={false} className="mt-8 p-8 sm:p-10">
        <MarkdownView content={page?.content || "Terms of service content is managed in Admin → Content → Pages."} />
      </LuxuryCard>
    </div>
  );
}
