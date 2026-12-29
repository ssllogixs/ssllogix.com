export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(input: string | Date): string {
  const date = typeof input === "string" ? new Date(input) : input;
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function formatDateTime(input: string | Date): string {
  const date = typeof input === "string" ? new Date(input) : input;
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const raw = typeof value === "object" ? JSON.stringify(value) : String(value);
  // Prevent CSV formula injection
  const safe = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function toCsv(headers: string[], rows: Array<Array<unknown>>): string {
  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ];
  return lines.join("\r\n");
}

export const SERVICE_CATEGORY_LABELS: Record<string, string> = {
  SOFTWARE_ERP: "Software & ERP",
  DATA_AI: "Data & AI",
  DIGITAL_GROWTH: "Digital Growth",
  CREATIVE_CONTENT: "Creative & Content",
  SECURITY_QA_SUPPORT: "Security, QA & Support",
  ACADEMIC: "Academic & FYP",
};

export const SERVICE_CATEGORY_PILLARS: Array<{
  key: string;
  anchor: string;
  title: string;
  tagline: string;
  description: string;
  scene: "rocket" | "neural" | "growth" | "shield" | "prism";
}> = [
  {
    key: "SOFTWARE_ERP",
    anchor: "software-erp",
    title: "Software & Enterprise ERP",
    tagline: "Mission-critical platforms engineered for speed and longevity.",
    description:
      "Bespoke web applications, mobile platforms, custom ERP systems, and deep architectural optimization built in modern TypeScript and PostgreSQL.",
    scene: "rocket",
  },
  {
    key: "DATA_AI",
    anchor: "data-ai",
    title: "Applied AI & Data Systems",
    tagline: "Autonomous workflows and warehouses grounded in real operations.",
    description:
      "Production AI automation, grounded Gemini chatbots, BI analytics, fault-tolerant ELT pipelines, and governed enterprise data management.",
    scene: "neural",
  },
  {
    key: "DIGITAL_GROWTH",
    anchor: "digital-growth",
    title: "Compounding Digital Growth",
    tagline: "Search authority and paid acquisition engineered around net revenue.",
    description:
      "Technical SEO, full-funnel digital marketing, executive social media storytelling, and disciplined PPC campaigns tied directly to pipeline.",
    scene: "growth",
  },
  {
    key: "SECURITY_QA_SUPPORT",
    anchor: "security-qa-support",
    title: "Security, QA & Managed Ops",
    tagline: "Hardened infrastructure, automated verification, and 24/7 readiness.",
    description:
      "Cloud maintenance, hosting security, Playwright QA automation, and SLA-backed technical support keeping every release rock solid.",
    scene: "shield",
  },
  {
    key: "CREATIVE_CONTENT",
    anchor: "creative-academic",
    title: "Creative Craft & Academic Mentorship",
    tagline: "Signature brand identities, editorial copy, and distinction-grade FYPs.",
    description:
      "Luxury graphic design, authoritative technical blogging, conversion copywriting, and senior-led FYP & thesis engineering mentorship.",
    scene: "prism",
  },
];

export function sanitizeHref(href: string | undefined | null): string {
  if (!href) return "/";
  const trimmed = href.trim();
  if (trimmed.startsWith("/")) return trimmed;
  try {
    const u = new URL(trimmed);
    if (u.protocol === "http:" || u.protocol === "https:" || u.protocol === "mailto:" || u.protocol === "tel:") {
      return trimmed;
    }
  } catch {
    // invalid
  }
  return "/";
}
