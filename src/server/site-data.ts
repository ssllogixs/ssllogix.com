import { db } from "./db";
import { DEFAULT_THEME, normalizeTheme, type ThemeTokens } from "@/lib/theme";
import { DEFAULT_PRICING_CONFIG, type PricingConfig } from "./pricing";
import {
  FALLBACK_SERVICES,
  FALLBACK_CASE_STUDIES,
  FALLBACK_POSTS,
  FALLBACK_TESTIMONIALS,
  FALLBACK_CLIENT_LOGOS,
  FALLBACK_TEAM,
  FALLBACK_CAREERS,
  FALLBACK_FAQS,
} from "./catalog";

export interface SiteSettingsMap {
  brand: {
    name: string;
    tagline: string;
    logoLightUrl: string;
    logoDarkUrl: string;
    accentLabel: string;
  };
  theme: ThemeTokens;
  motion: {
    enabled: boolean;
    intensity: number;
    bloomDesktop: boolean;
    starfieldWarp: boolean;
  };
  nav: {
    ctaLabel: string;
    ctaHref: string;
    links: Array<{ label: string; href: string; megaMenu?: boolean }>;
  };
  footer: {
    tagline: string;
    copyright: string;
  };
  home: {
    showWhatWeDo: boolean;
    showServices: boolean;
    showGrowth: boolean;
    showClients: boolean;
    showAbout: boolean;
    showInsights: boolean;
    showCta: boolean;
    chatbotEnabled: boolean;
    metrics: Array<{ label: string; value: string }>;
  };
  pricing: PricingConfig;
  seo: {
    defaultTitle: string;
    titleTemplate: string;
    defaultDescription: string;
    ogImage: string;
  };
  contact: {
    email: string;
    salesEmail: string;
    phone: string;
    whatsappNumber: string;
    bookingUrl: string;
    location: string;
    hours: string;
    socials: {
      linkedin?: string;
      github?: string;
      x?: string;
    };
  };
}

export const FALLBACK_SETTINGS: SiteSettingsMap = {
  brand: {
    name: "SSL Logics",
    tagline: "Luxury Software, AI & Digital Growth Studio",
    logoLightUrl: "/brand/ssl-logics-light.svg",
    logoDarkUrl: "/brand/ssl-logics-dark.svg",
    accentLabel: "Precision Engineered",
  },
  theme: DEFAULT_THEME,
  motion: {
    enabled: true,
    intensity: 1,
    bloomDesktop: true,
    starfieldWarp: true,
  },
  nav: {
    ctaLabel: "Get a Quote",
    ctaHref: "/pricing",
    links: [
      { label: "What We Do", href: "/what-we-do" },
      { label: "Services", href: "/services", megaMenu: true },
      { label: "Portfolio", href: "/portfolio" },
      { label: "Clients", href: "/clients" },
      { label: "Pricing", href: "/pricing" },
      { label: "FYP", href: "/fyp-assistance" },
      { label: "Blog", href: "/blog" },
      { label: "About", href: "/about" },
    ],
  },
  footer: {
    tagline: "Engineering flagship digital systems, autonomous AI, and measurable growth for ambitious teams worldwide.",
    copyright: "SSL Logics. All rights reserved.",
  },
  home: {
    showWhatWeDo: true,
    showServices: true,
    showGrowth: true,
    showClients: true,
    showAbout: true,
    showInsights: true,
    showCta: true,
    chatbotEnabled: true,
    metrics: [
      { label: "Specialized Disciplines", value: "20" },
      { label: "Core Web Vitals Target", value: "<2.5s" },
      { label: "Uptime Engineering", value: "99.9%" },
    ],
  },
  pricing: DEFAULT_PRICING_CONFIG,
  seo: {
    defaultTitle: "SSL Logics — Software Engineering, AI Automation & Digital Growth",
    titleTemplate: "%s | SSL Logics",
    defaultDescription:
      "Full-stack software engineering, ERP systems, applied AI automation, SEO growth, and FYP mentorship crafted with luxury precision.",
    ogImage: "/brand/og-default.svg",
  },
  contact: {
    email: "hello@ssllogics.com",
    salesEmail: "sales@ssllogics.com",
    phone: "+1 (555) 019-9000",
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "+15550199000",
    bookingUrl: process.env.NEXT_PUBLIC_BOOKING_URL || "https://cal.com/ssllogics",
    location: "Global Remote Studio · Engineering & Growth",
    hours: "Mon – Sat · 09:00 – 19:00 UTC+5",
    socials: {
      linkedin: "https://linkedin.com",
      github: "https://github.com",
      x: "https://x.com",
    },
  },
};

export async function getSiteSettings(): Promise<SiteSettingsMap> {
  try {
    const rows = await db.setting.findMany();
    const map = new Map(rows.map((r) => [r.key, r.value as Record<string, unknown>]));

    return {
      brand: { ...FALLBACK_SETTINGS.brand, ...(map.get("brand") ?? {}) } as SiteSettingsMap["brand"],
      theme: normalizeTheme(map.get("theme")),
      motion: { ...FALLBACK_SETTINGS.motion, ...(map.get("motion") ?? {}) } as SiteSettingsMap["motion"],
      nav: { ...FALLBACK_SETTINGS.nav, ...(map.get("nav") ?? {}) } as SiteSettingsMap["nav"],
      footer: { ...FALLBACK_SETTINGS.footer, ...(map.get("footer") ?? {}) } as SiteSettingsMap["footer"],
      home: { ...FALLBACK_SETTINGS.home, ...(map.get("home") ?? {}) } as SiteSettingsMap["home"],
      pricing: { ...FALLBACK_SETTINGS.pricing, ...(map.get("pricing") ?? {}) } as PricingConfig,
      seo: { ...FALLBACK_SETTINGS.seo, ...(map.get("seo") ?? {}) } as SiteSettingsMap["seo"],
      contact: { ...FALLBACK_SETTINGS.contact, ...(map.get("contact") ?? {}) } as SiteSettingsMap["contact"],
    };
  } catch {
    return FALLBACK_SETTINGS;
  }
}

export async function getPublishedCounts() {
  try {
    const [services, caseStudies, posts, testimonials, clients, team, careers, faqs] =
      await Promise.all([
        db.service.count({ where: { status: "PUBLISHED" } }),
        db.caseStudy.count({ where: { status: "PUBLISHED" } }),
        db.blogPost.count({ where: { status: "PUBLISHED" } }),
        db.testimonial.count({ where: { status: "PUBLISHED" } }),
        db.clientLogo.count({ where: { status: "PUBLISHED" } }),
        db.teamMember.count({ where: { status: "PUBLISHED" } }),
        db.career.count({ where: { status: "PUBLISHED" } }),
        db.faq.count({ where: { status: "PUBLISHED" } }),
      ]);
    return { services, caseStudies, posts, testimonials, clients, team, careers, faqs };
  } catch {
    return {
      services: FALLBACK_SERVICES.length,
      caseStudies: FALLBACK_CASE_STUDIES.length,
      posts: FALLBACK_POSTS.length,
      testimonials: FALLBACK_TESTIMONIALS.length,
      clients: FALLBACK_CLIENT_LOGOS.length,
      team: FALLBACK_TEAM.length,
      careers: FALLBACK_CAREERS.length,
      faqs: FALLBACK_FAQS.length,
    };
  }
}
