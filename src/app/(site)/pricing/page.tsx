import type { Metadata } from "next";
import { getPublishedServices } from "@/server/catalog";
import { getPricingConfig } from "@/server/pricing";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { QuoteEstimatorClient } from "@/components/forms/QuoteEstimatorClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Quote Estimator & Pricing",
  description:
    "Configure your software, AI, SEO, or ERP services and get an instant transparent project budget range.",
};

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const sp = await searchParams;
  const [allServices, pricingConfig] = await Promise.all([
    getPublishedServices(),
    getPricingConfig(),
  ]);
  const services = allServices.map((s) => ({
    slug: s.slug,
    name: s.name,
    category: s.category,
    basePriceUsd: s.basePriceUsd,
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Quote Estimator" }]} />

      <div className="mb-10 max-w-3xl space-y-3">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#FFA800]">
          Transparent Scoping
        </p>
        <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
          Interactive Quote Estimator
        </h1>
        <p className="text-base text-[#F4F7FC]/75">
          Combine any of our 20 services, choose your engagement tier and pace, and lock in a formal milestone proposal.
        </p>
      </div>

      <QuoteEstimatorClient
        services={services}
        pricingConfig={pricingConfig}
        initialServiceSlug={sp.service}
      />
    </div>
  );
}
