import type { Metadata } from "next";
import { getPublishedPageBySlug } from "@/server/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import { MarkdownView } from "@/components/ui/MarkdownView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How SSL Logics handles inquiry data, security signals, and privacy.",
};

export default async function PrivacyPage() {
  const page = await getPublishedPageBySlug("privacy");

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]} />
      <h1 className="font-display text-4xl font-bold text-white">
        {page?.title || "Privacy Policy"}
      </h1>
      <LuxuryCard tilt={false} className="mt-8 p-8 sm:p-10">
        <MarkdownView content={page?.content || "Privacy policy content is managed in Admin → Content → Pages."} />
      </LuxuryCard>
    </div>
  );
}
