import { describe, it, expect } from "vitest";
import { calculateQuoteEstimate, DEFAULT_PRICING_CONFIG } from "@/server/pricing";

describe("calculateQuoteEstimate", () => {
  it("computes base total, multipliers, and rounded range accurately", () => {
    const res = calculateQuoteEstimate({
      services: [
        { slug: "web-development", name: "Web Development", basePriceUsd: 3500 },
        { slug: "seo", name: "SEO", basePriceUsd: 1500 },
      ],
      tier: "growth", // 1.35
      timeline: "rush", // 1.35
      config: DEFAULT_PRICING_CONFIG,
    });

    expect(res.baseTotalUsd).toBe(5000);
    expect(res.tierMultiplier).toBe(1.35);
    expect(res.timelineMultiplier).toBe(1.35);
    expect(res.estimatedMidUsd).toBe(Math.round(5000 * 1.35 * 1.35));
    expect(res.estimatedLowUsd).toBeLessThan(res.estimatedMidUsd);
    expect(res.estimatedHighUsd).toBeGreaterThan(res.estimatedMidUsd);
  });

  it("falls back to 1.0 multipliers for unknown tier/timeline keys", () => {
    const res = calculateQuoteEstimate({
      services: [{ slug: "ai-chatbot", name: "AI Chatbot", basePriceUsd: 2000 }],
      tier: "unknown-tier",
      timeline: "unknown-timeline",
    });

    expect(res.tierMultiplier).toBe(1.0);
    expect(res.timelineMultiplier).toBe(1.0);
    expect(res.estimatedMidUsd).toBe(2000);
  });
});
