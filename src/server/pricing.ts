import { db } from "./db";
import { FALLBACK_SERVICES } from "./catalog";

export interface PricingConfig {
  tiers: Record<string, { label: string; multiplier: number; description?: string }>;
  timelines: Record<string, { label: string; multiplier: number }>;
  rangeLowFactor: number;
  rangeHighFactor: number;
  currency: string;
}

export const DEFAULT_PRICING_CONFIG: PricingConfig = {
  tiers: {
    starter: { label: "Starter", multiplier: 1.0, description: "Essential launch scope" },
    growth: { label: "Growth", multiplier: 1.35, description: "Expanded integrations & analytics" },
    enterprise: { label: "Enterprise", multiplier: 1.85, description: "Custom SLA & dedicated squad" },
  },
  timelines: {
    flexible: { label: "Flexible (8–12+ wks)", multiplier: 0.95 },
    standard: { label: "Standard (4–8 wks)", multiplier: 1.0 },
    rush: { label: "Accelerated (2–4 wks)", multiplier: 1.35 },
  },
  rangeLowFactor: 0.9,
  rangeHighFactor: 1.2,
  currency: "USD",
};

export interface QuoteEstimateInput {
  services: Array<{ slug: string; name: string; basePriceUsd: number }>;
  tier: string;
  timeline: string;
  config?: PricingConfig;
}

export interface QuoteEstimateResult {
  currency: string;
  services: Array<{ slug: string; name: string; basePriceUsd: number }>;
  baseTotalUsd: number;
  tier: string;
  tierMultiplier: number;
  timeline: string;
  timelineMultiplier: number;
  estimatedMidUsd: number;
  estimatedLowUsd: number;
  estimatedHighUsd: number;
}

export function calculateQuoteEstimate(input: QuoteEstimateInput): QuoteEstimateResult {
  const cfg = input.config ?? DEFAULT_PRICING_CONFIG;
  const tierKey = input.tier.toLowerCase();
  const timelineKey = input.timeline.toLowerCase();

  const tierMultiplier = cfg.tiers[tierKey]?.multiplier ?? 1.0;
  const timelineMultiplier = cfg.timelines[timelineKey]?.multiplier ?? 1.0;

  const baseTotalUsd = input.services.reduce((sum, s) => sum + Math.max(0, s.basePriceUsd), 0);
  const estimatedMidUsd = Math.round(baseTotalUsd * tierMultiplier * timelineMultiplier);
  const estimatedLowUsd = Math.round((estimatedMidUsd * cfg.rangeLowFactor) / 50) * 50;
  const estimatedHighUsd = Math.round((estimatedMidUsd * cfg.rangeHighFactor) / 50) * 50;

  return {
    currency: cfg.currency || "USD",
    services: input.services,
    baseTotalUsd,
    tier: tierKey,
    tierMultiplier,
    timeline: timelineKey,
    timelineMultiplier,
    estimatedMidUsd,
    estimatedLowUsd,
    estimatedHighUsd,
  };
}

export async function getPricingConfig(): Promise<PricingConfig> {
  try {
    const setting = await db.setting.findUnique({ where: { key: "pricing" } });
    if (!setting?.value || typeof setting.value !== "object") {
      return DEFAULT_PRICING_CONFIG;
    }
    const raw = setting.value as Partial<PricingConfig>;
    return {
      tiers: raw.tiers ?? DEFAULT_PRICING_CONFIG.tiers,
      timelines: raw.timelines ?? DEFAULT_PRICING_CONFIG.timelines,
      rangeLowFactor: typeof raw.rangeLowFactor === "number" ? raw.rangeLowFactor : 0.9,
      rangeHighFactor: typeof raw.rangeHighFactor === "number" ? raw.rangeHighFactor : 1.2,
      currency: raw.currency ?? "USD",
    };
  } catch {
    return DEFAULT_PRICING_CONFIG;
  }
}

export async function estimateQuoteFromDb(
  serviceSlugs: string[],
  tier: string,
  timeline: string
): Promise<QuoteEstimateResult> {
  const config = await getPricingConfig();
  let services: Array<{ slug: string; name: string; basePriceUsd: number }> = [];

  try {
    services = await db.service.findMany({
      where: { slug: { in: serviceSlugs }, status: "PUBLISHED" },
      select: { slug: true, name: true, basePriceUsd: true },
    });
  } catch {
    services = FALLBACK_SERVICES.filter((s) => serviceSlugs.includes(s.slug)).map((s) => ({
      slug: s.slug,
      name: s.name,
      basePriceUsd: s.basePriceUsd,
    }));
  }

  return calculateQuoteEstimate({ services, tier, timeline, config });
}
