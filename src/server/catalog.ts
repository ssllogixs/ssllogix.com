import { db } from "./db";
import type { ServiceCategory, PublishStatus } from "@/generated/prisma/client";

export function isDbUnavailable(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const e = error as { code?: string; message?: string; name?: string };
  const msg = String(e.message || "");
  return (
    e.code === "ECONNREFUSED" ||
    e.code === "P1001" ||
    e.code === "P1002" ||
    e.code === "P1003" ||
    e.code === "P2021" ||
    e.name === "PrismaClientInitializationError" ||
    msg.includes("ECONNREFUSED") ||
    msg.includes("Can't reach database") ||
    msg.includes("AggregateError") ||
    msg.includes("Connection terminated") ||
    msg.includes("does not exist")
  );
}

const NOW = new Date("2026-12-20T10:00:00.000Z");

export const FALLBACK_SERVICES = [
  {
    id: "svc-1",
    slug: "web-development",
    name: "Web Development",
    category: "SOFTWARE_ERP" as ServiceCategory,
    shortPitch: "Bespoke, high-velocity web platforms engineered for luxury conversion and sub-second speed.",
    description: "## Flagship Web Platforms\n\nWe architect and deliver mission-critical web applications, SaaS platforms, and flagship digital experiences with precision TypeScript engineering, edge caching, and cinematic user interfaces.\n\n### Architectural Highlights\n- Server-first Next.js App Router architecture with sub-2.5s LCP\n- Strict Zod input validation, CSP/HSTS headers, and zero SQL injection surface\n- Modular design systems built on Tailwind CSS 4 tokens and smooth 3D motion",
    deliverables: ["Architecture blueprint", "Responsive Next.js frontend", "REST/GraphQL API layer", "CI/CD & telemetry setup", "Core Web Vitals tuning"],
    techStack: ["Next.js", "TypeScript", "React", "PostgreSQL", "Tailwind CSS", "Three.js"],
    icon: "globe",
    basePriceUsd: 3500,
    isFeatured: true,
    sortOrder: 1,
    status: "PUBLISHED" as PublishStatus,
    seoTitle: "Web Development Services — SSL Logics",
    seoDescription: "Bespoke, high-velocity web platforms engineered for luxury conversion and sub-second speed.",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "svc-2",
    slug: "app-development",
    name: "App Development",
    category: "SOFTWARE_ERP" as ServiceCategory,
    shortPitch: "Native-feel iOS and Android applications built for fluid 60fps interactions and offline reliability.",
    description: "## Mobile Flagships for iOS & Android\n\nFrom consumer flagships to enterprise field apps, we build resilient cross-platform and native mobile applications backed by real-time cloud synchronization and biometric security.",
    deliverables: ["Product UX prototype", "iOS & Android builds", "Push & real-time sync", "App Store & Play Store submission"],
    techStack: ["React Native", "Expo", "Swift", "Kotlin", "TypeScript", "PostgreSQL"],
    icon: "smartphone",
    basePriceUsd: 5500,
    isFeatured: false,
    sortOrder: 2,
    status: "PUBLISHED" as PublishStatus,
    seoTitle: "App Development Services — SSL Logics",
    seoDescription: "Native-feel iOS and Android applications built for fluid 60fps interactions.",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "svc-3",
    slug: "erp-management-system",
    name: "ERP Management System",
    category: "SOFTWARE_ERP" as ServiceCategory,
    shortPitch: "Unified operations platforms connecting inventory, finance, HR, and executive reporting in real time.",
    description: "## Custom Enterprise ERP\n\nEliminate spreadsheet sprawl with a custom ERP engineered around your exact operational workflows, role-based approvals, multi-branch ledger controls, and executive analytics.",
    deliverables: ["Process mapping & schema", "Inventory, HR & finance modules", "RBAC & audit trail", "Data migration & staff training"],
    techStack: ["Next.js", "PostgreSQL", "Prisma", "Node.js", "Redis", "Docker"],
    icon: "layers",
    basePriceUsd: 8000,
    isFeatured: true,
    sortOrder: 3,
    status: "PUBLISHED" as PublishStatus,
    seoTitle: "ERP Management System — SSL Logics",
    seoDescription: "Unified operations platforms connecting inventory, finance, HR, and executive reporting.",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "svc-4",
    slug: "system-optimization",
    name: "System Optimization",
    category: "SOFTWARE_ERP" as ServiceCategory,
    shortPitch: "Deep profiling, database indexing, and architecture modernization to cut latency and cloud spend.",
    description: "## Performance & Latency Engineering\n\nWe diagnose slow queries, memory leaks, bloated bundles, and fragile legacy services—delivering measurable reductions in p95 response times and monthly infrastructure cost.",
    deliverables: ["Performance audit report", "SQL & index tuning", "Caching & CDN architecture", "Load-test benchmark before/after"],
    techStack: ["PostgreSQL", "Redis", "Cloudflare", "OpenTelemetry", "Node.js"],
    icon: "gauge",
    basePriceUsd: 2200,
    isFeatured: false,
    sortOrder: 4,
    status: "PUBLISHED" as PublishStatus,
    seoTitle: "System Optimization — SSL Logics",
    seoDescription: "Deep profiling, database indexing, and architecture modernization.",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "svc-5",
    slug: "ai-automation",
    name: "AI Automation",
    category: "DATA_AI" as ServiceCategory,
    shortPitch: "Intelligent workflow pipelines that automate triage, document extraction, and operational handoffs.",
    description: "## Autonomous AI Operations\n\nWe embed reliable LLM agents and deterministic workflows into your CRM, ERP, and support queues—saving hundreds of manual hours while maintaining human-in-the-loop governance.",
    deliverables: ["Automation ROI blueprint", "Production AI workflows", "Guardrails & evaluation suite", "Monitoring dashboard"],
    techStack: ["Gemini API", "Vercel AI SDK", "Python", "TypeScript", "n8n", "PostgreSQL"],
    icon: "cpu",
    basePriceUsd: 4000,
    isFeatured: true,
    sortOrder: 5,
    status: "PUBLISHED" as PublishStatus,
    seoTitle: "AI Automation — SSL Logics",
    seoDescription: "Intelligent workflow pipelines that automate triage, extraction, and handoffs.",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "svc-6",
    slug: "ai-chatbot",
    name: "AI Chatbot",
    category: "DATA_AI" as ServiceCategory,
    shortPitch: "Grounded, brand-safe AI concierges trained on your services, catalog, and support playbooks.",
    description: "## Grounded Brand AI Concierges\n\nDeploy an always-on conversational assistant that answers complex visitor questions accurately, qualifies leads, books consultations, and hands off edge cases to your team seamlessly.",
    deliverables: ["Knowledge grounding pipeline", "Custom brand UI widget", "Lead capture & handoff", "Transcript analytics"],
    techStack: ["Gemini", "AI SDK", "Next.js", "PostgreSQL", "Zod"],
    icon: "bot",
    basePriceUsd: 2800,
    isFeatured: true,
    sortOrder: 6,
    status: "PUBLISHED" as PublishStatus,
    seoTitle: "AI Chatbot Development — SSL Logics",
    seoDescription: "Grounded, brand-safe AI concierges trained on your services and catalog.",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "svc-7",
    slug: "data-analysis",
    name: "Data Analysis",
    category: "DATA_AI" as ServiceCategory,
    shortPitch: "Executive BI dashboards and statistical modeling that turn raw operational logs into crisp decisions.",
    description: "## Executive BI & Analytics\n\nWe uncover revenue leaks, cohort retention patterns, and operational bottlenecks through rigorous statistical analysis and live executive dashboards your team actually uses.",
    deliverables: ["KPI taxonomy & data audit", "Interactive BI dashboards", "Cohort & forecast models", "Executive insight deck"],
    techStack: ["Python", "SQL", "Power BI", "Looker", "Recharts", "PostgreSQL"],
    icon: "bar-chart-3",
    basePriceUsd: 2400,
    isFeatured: false,
    sortOrder: 7,
    status: "PUBLISHED" as PublishStatus,
    seoTitle: "Data Analysis — SSL Logics",
    seoDescription: "Executive BI dashboards and statistical modeling.",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "svc-8",
    slug: "data-engineering",
    name: "Data Engineering",
    category: "DATA_AI" as ServiceCategory,
    shortPitch: "Fault-tolerant ETL/ELT pipelines and modern warehouses built for clean, trustworthy analytics.",
    description: "## Resilient Data Pipelines\n\nWe design automated ingestion, transformation, and validation pipelines that unify disparate SaaS, ERP, and telemetry sources into a single governed source of truth.",
    deliverables: ["Warehouse architecture", "Automated ELT pipelines", "Data quality tests", "Lineage & alerting"],
    techStack: ["Python", "dbt", "Airflow", "PostgreSQL", "BigQuery", "Cloudflare R2"],
    icon: "database",
    basePriceUsd: 4800,
    isFeatured: false,
    sortOrder: 8,
    status: "PUBLISHED" as PublishStatus,
    seoTitle: "Data Engineering — SSL Logics",
    seoDescription: "Fault-tolerant ETL/ELT pipelines and modern warehouses.",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "svc-9",
    slug: "data-management",
    name: "Data Management",
    category: "DATA_AI" as ServiceCategory,
    shortPitch: "Governance, deduplication, backup automation, and compliance controls for enterprise datasets.",
    description: "## Enterprise Data Governance\n\nProtect your organization's most valuable asset with structured data catalogs, retention policies, encrypted backup drills, and master data harmonization.",
    deliverables: ["Data governance policy", "Master data cleansing", "Automated backup & DR plan", "Access control matrix"],
    techStack: ["PostgreSQL", "AWS/R2", "SQL", "Terraform", "Encryption KMS"],
    icon: "hard-drive",
    basePriceUsd: 2600,
    isFeatured: false,
    sortOrder: 9,
    status: "PUBLISHED" as PublishStatus,
    seoTitle: "Data Management — SSL Logics",
    seoDescription: "Governance, deduplication, backup automation, and compliance controls.",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "svc-10",
    slug: "seo",
    name: "SEO",
    category: "DIGITAL_GROWTH" as ServiceCategory,
    shortPitch: "Technical, structural, and authority SEO engineered to compound high-intent organic pipeline.",
    description: "## Technical & Commercial SEO\n\nWe combine crawl architecture, structured JSON-LD schemas, Core Web Vitals excellence, and editorial topic clusters to capture commercial search intent across competitive markets.",
    deliverables: ["Technical SEO audit & fixes", "Keyword & intent roadmap", "Schema & on-page optimization", "Monthly rank & revenue report"],
    techStack: ["Next.js Metadata", "JSON-LD", "Search Console", "Ahrefs", "GA4"],
    icon: "search",
    basePriceUsd: 1600,
    isFeatured: true,
    sortOrder: 10,
    status: "PUBLISHED" as PublishStatus,
    seoTitle: "SEO Services — SSL Logics",
    seoDescription: "Technical, structural, and authority SEO engineered to compound organic pipeline.",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "svc-11",
    slug: "digital-marketing",
    name: "Digital Marketing",
    category: "DIGITAL_GROWTH" as ServiceCategory,
    shortPitch: "Full-funnel acquisition systems aligning positioning, landing experiences, and lifecycle automation.",
    description: "## Full-Funnel Growth Architecture\n\nMove beyond disconnected campaigns with an integrated growth architecture spanning conversion-rate optimization, multi-channel attribution, and automated nurture sequences.",
    deliverables: ["Go-to-market growth plan", "Conversion funnel design", "Email & lifecycle flows", "Attribution dashboard"],
    techStack: ["GA4", "Resend", "Meta Pixel", "Google Tag Manager", "CRM"],
    icon: "trending-up",
    basePriceUsd: 2000,
    isFeatured: false,
    sortOrder: 11,
    status: "PUBLISHED" as PublishStatus,
    seoTitle: "Digital Marketing — SSL Logics",
    seoDescription: "Full-funnel acquisition systems aligning positioning and lifecycle automation.",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "svc-12",
    slug: "social-media-marketing",
    name: "Social Media Marketing",
    category: "DIGITAL_GROWTH" as ServiceCategory,
    shortPitch: "Editorial brand storytelling and community momentum built for LinkedIn, Instagram, and X.",
    description: "## Luxury Brand Social Presence\n\nWe craft luxury visual systems, executive thought-leadership calendars, and short-form video concepts that elevate authority and generate inbound conversations.",
    deliverables: ["Channel voice & visual kit", "Monthly content calendar", "Short-form & carousel assets", "Community & engagement reporting"],
    techStack: ["Figma", "After Effects", "LinkedIn", "Instagram", "Analytics"],
    icon: "share-2",
    basePriceUsd: 1400,
    isFeatured: false,
    sortOrder: 12,
    status: "PUBLISHED" as PublishStatus,
    seoTitle: "Social Media Marketing — SSL Logics",
    seoDescription: "Editorial brand storytelling and community momentum.",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "svc-13",
    slug: "paid-ads-ppc",
    name: "Paid Ads & PPC",
    category: "DIGITAL_GROWTH" as ServiceCategory,
    shortPitch: "Precision-targeted Google, Meta, and LinkedIn campaigns engineered around net ROAS and CAC.",
    description: "## Disciplined Paid Acquisition\n\nEvery ad dollar is tracked to qualified pipeline. We manage creative testing, negative keyword hygiene, landing page pairing, and real-time bid strategy.",
    deliverables: ["Account & tracking setup", "Ad creative & copy variants", "Weekly bid & audience tuning", "ROAS & pipeline dashboard"],
    techStack: ["Google Ads", "Meta Ads", "LinkedIn Campaign Manager", "Server-side CAPI"],
    icon: "target",
    basePriceUsd: 1800,
    isFeatured: false,
    sortOrder: 13,
    status: "PUBLISHED" as PublishStatus,
    seoTitle: "Paid Ads & PPC — SSL Logics",
    seoDescription: "Precision-targeted Google, Meta, and LinkedIn campaigns.",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "svc-14",
    slug: "graphic-design",
    name: "Graphic Design",
    category: "CREATIVE_CONTENT" as ServiceCategory,
    shortPitch: "Signature brand identities, pitch decks, and UI visual systems with unmistakable luxury craft.",
    description: "## Luxury Brand Systems\n\nFrom foundational logo systems and typography hierarchies to investor decks and marketing collateral, we design coherent visual languages that command immediate trust.",
    deliverables: ["Brand identity guidelines", "Custom iconography & typography", "Investor & sales decks", "Social & print templates"],
    techStack: ["Figma", "Illustrator", "Photoshop", "Blender", "Design Tokens"],
    icon: "palette",
    basePriceUsd: 1500,
    isFeatured: false,
    sortOrder: 14,
    status: "PUBLISHED" as PublishStatus,
    seoTitle: "Graphic Design — SSL Logics",
    seoDescription: "Signature brand identities, pitch decks, and UI visual systems.",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "svc-15",
    slug: "blogging",
    name: "Blogging",
    category: "CREATIVE_CONTENT" as ServiceCategory,
    shortPitch: "Research-backed technical and industry articles structured to rank, educate, and convert.",
    description: "## Authoritative Editorial Programs\n\nOur specialist writers interview your domain experts and produce authoritative long-form articles optimized for both human decision-makers and modern search engines.",
    deliverables: ["Editorial cluster strategy", "SEO-structured long-form posts", "Custom diagrams & visuals", "CMS publishing & internal links"],
    techStack: ["Markdown", "CMS", "SEO Briefs", "Editorial QA"],
    icon: "book-open",
    basePriceUsd: 1000,
    isFeatured: false,
    sortOrder: 15,
    status: "PUBLISHED" as PublishStatus,
    seoTitle: "Blogging Services — SSL Logics",
    seoDescription: "Research-backed technical and industry articles structured to rank and convert.",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "svc-16",
    slug: "content-writing",
    name: "Content Writing",
    category: "CREATIVE_CONTENT" as ServiceCategory,
    shortPitch: "Sharp conversion copy for landing pages, whitepapers, product UI, and email sequences.",
    description: "## Executive Conversion Copywriting\n\nClear positioning wins deals. We distill complex technical capabilities into persuasive, jargon-free narratives that speak directly to executive buyers.",
    deliverables: ["Messaging & positioning matrix", "Website & landing page copy", "Case study narratives", "Sales & onboarding emails"],
    techStack: ["Copywriting Frameworks", "UX Writing", "Brand Voice Guide"],
    icon: "pen-tool",
    basePriceUsd: 1100,
    isFeatured: false,
    sortOrder: 16,
    status: "PUBLISHED" as PublishStatus,
    seoTitle: "Content Writing — SSL Logics",
    seoDescription: "Sharp conversion copy for landing pages, whitepapers, and product UI.",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "svc-17",
    slug: "maintenance-hosting-security",
    name: "Maintenance, Hosting & Security",
    category: "SECURITY_QA_SUPPORT" as ServiceCategory,
    shortPitch: "24/7 uptime monitoring, hardened cloud hosting, daily backups, and proactive patching.",
    description: "## Managed Cloud & Security Ops\n\nKeep your digital infrastructure resilient against downtime and threats. We manage cloud deployments, SSL/WAF rules, dependency security patches, and automated incident alerts.",
    deliverables: ["Managed cloud & WAF setup", "24/7 uptime & latency alerts", "Automated daily DB backups", "Monthly security & patch report"],
    techStack: ["Cloudflare", "PostgreSQL", "Docker", "Linux", "CSP/HSTS"],
    icon: "shield",
    basePriceUsd: 900,
    isFeatured: false,
    sortOrder: 17,
    status: "PUBLISHED" as PublishStatus,
    seoTitle: "Maintenance, Hosting & Security — SSL Logics",
    seoDescription: "24/7 uptime monitoring, hardened cloud hosting, and proactive patching.",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "svc-18",
    slug: "quality-assurance",
    name: "Quality Assurance",
    category: "SECURITY_QA_SUPPORT" as ServiceCategory,
    shortPitch: "Automated Playwright E2E suites, API contract testing, and security regression checks.",
    description: "## Automated QA Engineering\n\nShip with calm confidence. Our QA engineers build repeatable test harnesses covering critical user journeys, responsive layouts, accessibility, and edge-case failure modes.",
    deliverables: ["Test plan & risk matrix", "Playwright E2E automation", "API & load test suites", "Defect triage & sign-off"],
    techStack: ["Playwright", "Vitest", "Postman", "Lighthouse", "OWASP"],
    icon: "check-circle-2",
    basePriceUsd: 1800,
    isFeatured: false,
    sortOrder: 18,
    status: "PUBLISHED" as PublishStatus,
    seoTitle: "Quality Assurance — SSL Logics",
    seoDescription: "Automated Playwright E2E suites, API contract testing, and regression checks.",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "svc-19",
    slug: "customer-support",
    name: "Customer Support",
    category: "SECURITY_QA_SUPPORT" as ServiceCategory,
    shortPitch: "Dedicated technical helpdesk operations, SLA ticket triage, and knowledge-base engineering.",
    description: "## SLA Technical Support Operations\n\nDeliver responsive, knowledgeable customer care backed by structured SLA tracking, escalation workflows, and living documentation that reduces repeat ticket volume.",
    deliverables: ["Helpdesk & SLA setup", "Tier 1–2 technical triage", "Self-serve knowledge base", "Weekly CSAT & resolution report"],
    techStack: ["Ticket Engine", "SLA Workflows", "AI Assist", "Knowledge Base"],
    icon: "headphones",
    basePriceUsd: 1300,
    isFeatured: false,
    sortOrder: 19,
    status: "PUBLISHED" as PublishStatus,
    seoTitle: "Customer Support — SSL Logics",
    seoDescription: "Dedicated technical helpdesk operations and SLA ticket triage.",
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "svc-20",
    slug: "fyp-thesis-assistance",
    name: "FYP & Thesis Assistance",
    category: "ACADEMIC" as ServiceCategory,
    shortPitch: "End-to-end engineering mentorship, architecture guidance, and research methodology for final-year projects.",
    description: "## Distinction-Grade Academic Mentorship\n\nWe mentor undergraduate and graduate students through topic scoping, dataset engineering, full-stack or AI prototype architecture, evaluation methodology, and defense readiness—strictly focused on genuine learning and academic integrity.",
    deliverables: ["Topic & architecture mentoring", "Weekly technical code reviews", "Experiment & evaluation design", "Defense presentation coaching"],
    techStack: ["Python", "PyTorch", "Next.js", "PostgreSQL", "LaTeX", "Git"],
    icon: "graduation-cap",
    basePriceUsd: 650,
    isFeatured: true,
    sortOrder: 20,
    status: "PUBLISHED" as PublishStatus,
    seoTitle: "FYP & Thesis Assistance — SSL Logics",
    seoDescription: "End-to-end engineering mentorship and architecture guidance for final-year projects.",
    createdAt: NOW,
    updatedAt: NOW,
  },
];

export const FALLBACK_HERO_SLIDES = [
  {
    id: "slide-1",
    eyebrow: "SIGNATURE SOFTWARE & DIGITAL ENGINEERING",
    headline: "Architecting Digital Systems Built to Outlast Markets",
    subline: "Custom web platforms, enterprise ERPs, and luxury brand experiences engineered with surgical precision and cinematic motion.",
    ctaLabel: "Estimate Your Project",
    ctaHref: "/pricing",
    scene: "rocket",
    sortOrder: 1,
    status: "PUBLISHED" as PublishStatus,
  },
  {
    id: "slide-2",
    eyebrow: "APPLIED AI & DATA INTELLIGENCE",
    headline: "Autonomous AI Workflows Grounded in Your Operations",
    subline: "From bespoke Gemini concierges to resilient ELT pipelines, we turn fragmented data into compounding operational leverage.",
    ctaLabel: "Explore AI Systems",
    ctaHref: "/services/ai-automation",
    scene: "neural",
    sortOrder: 2,
    status: "PUBLISHED" as PublishStatus,
  },
  {
    id: "slide-3",
    eyebrow: "COMPOUNDING DIGITAL GROWTH",
    headline: "Precision SEO & Acquisition Engineered for Revenue",
    subline: "Technical search architecture, high-converting funnels, and data-backed campaigns designed for measurable market share.",
    ctaLabel: "Request Free Audit",
    ctaHref: "/free-audit",
    scene: "growth",
    sortOrder: 3,
    status: "PUBLISHED" as PublishStatus,
  },
  {
    id: "slide-4",
    eyebrow: "SECURITY, QA & RELIABILITY",
    headline: "Zero-Compromise Infrastructure, Hardened Around the Clock",
    subline: "Automated Playwright verification, hardened cloud architecture, and real-time uptime telemetry protecting every release.",
    ctaLabel: "View Security Services",
    ctaHref: "/services/maintenance-hosting-security",
    scene: "shield",
    sortOrder: 4,
    status: "PUBLISHED" as PublishStatus,
  },
  {
    id: "slide-5",
    eyebrow: "CREATIVE CRAFT & ACADEMIC MENTORSHIP",
    headline: "From Flagship Brand Systems to Distinction-Level Research",
    subline: "Unmistakable visual design and structured FYP & thesis engineering mentorship delivered by senior practitioners.",
    ctaLabel: "Start a Conversation",
    ctaHref: "/contact",
    scene: "prism",
    sortOrder: 5,
    status: "PUBLISHED" as PublishStatus,
  },
];

export const FALLBACK_CASE_STUDIES = [
  {
    id: "case-1",
    slug: "apex-logistics-erp",
    title: "Unified Multi-Warehouse ERP Transformation",
    clientName: "Apex Logistics (Sample Preview)",
    summary: "Replaced fragmented hub spreadsheets with a real-time PostgreSQL & Next.js ERP unifying inventory, dispatch, and finance.",
    challenge: "Six regional warehouses operated on disconnected spreadsheets, causing stock discrepancies, delayed invoicing, and zero executive visibility.",
    solution: "Architected a custom role-based ERP with live barcode ledger sync, automated purchase orders, and sub-second executive dashboards.",
    headlineMetric: "3.4× Faster Order Cycle",
    results: [
      { label: "Reconciliation Time", value: "-78%" },
      { label: "Inventory Accuracy", value: "99.7%" },
      { label: "Rollout Window", value: "9 Weeks" },
    ],
    serviceSlugs: ["erp-management-system", "web-development"],
    coverUrl: null,
    isFeatured: true,
    status: "PUBLISHED" as PublishStatus,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "case-2",
    slug: "lumina-ai-concierge",
    title: "Grounded AI Support & Lead Qualification Concierge",
    clientName: "Lumina Commerce (Sample Preview)",
    summary: "Deployed a Gemini-grounded conversational assistant resolving routine questions instantly while escalating edge cases cleanly.",
    challenge: "High inbound support volume slowed first response times and buried high-intent enterprise buyer inquiries.",
    solution: "Engineered a streaming AI assistant grounded directly on live catalog & FAQ data with automated lead capture and ticket handoff.",
    headlineMetric: "62% Automated Resolution",
    results: [
      { label: "First Response", value: "<2 sec" },
      { label: "Qualified Leads", value: "+41%" },
      { label: "Support Load", value: "-54%" },
    ],
    serviceSlugs: ["ai-chatbot", "ai-automation"],
    coverUrl: null,
    isFeatured: true,
    status: "PUBLISHED" as PublishStatus,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "case-3",
    slug: "meridian-technical-seo-overhaul",
    title: "Technical SEO & Core Web Vitals Architecture Overhaul",
    clientName: "Meridian SaaS (Sample Preview)",
    summary: "Rebuilt a slow legacy site into a structured Next.js platform with automated JSON-LD schemas and sub-second page delivery.",
    challenge: "Legacy client-rendered pages suffered 5.2s LCP and poor crawl indexation across high-value commercial keywords.",
    solution: "Migrated to Next.js Server Components with programmatic schema markup, image pipelines, and semantic internal linking.",
    headlineMetric: "+184% Organic Pipeline",
    results: [
      { label: "Mobile LCP", value: "1.4s" },
      { label: "Top-3 Keywords", value: "+92" },
      { label: "Demo Conversions", value: "+63%" },
    ],
    serviceSlugs: ["seo", "web-development", "system-optimization"],
    coverUrl: null,
    isFeatured: false,
    status: "PUBLISHED" as PublishStatus,
    createdAt: NOW,
    updatedAt: NOW,
  },
];

export const FALLBACK_POSTS = [
  {
    id: "post-1",
    slug: "engineering-sub-second-nextjs-platforms",
    title: "Engineering Sub-Second Next.js Platforms with Persistent WebGL",
    excerpt: "How we pair Server Components, edge caching, and a single Three.js motion clock without compromising Core Web Vitals.",
    content: "## Why One Persistent Canvas Wins\n\nMounting a single persistent Three.js `<Canvas>` in the public layout eliminates GPU context teardown between route transitions and enables seamless starfield warp animations.\n\n### Practical Performance Guardrails\n- Defer WebGL initialization until after first paint so LCP stays under 2.5s\n- Cap device pixel ratio at `1.5` and enable Bloom exclusively on desktop\n- Pause rendering automatically when `document.hidden` is true\n- Provide a clean static fallback when `prefers-reduced-motion` is enabled",
    category: "Engineering",
    tags: ["Next.js", "Three.js", "Performance"],
    authorName: "SSL Logics Architecture Team",
    coverUrl: null,
    status: "PUBLISHED" as PublishStatus,
    publishedAt: NOW,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "post-2",
    slug: "grounded-gemini-chatbots-without-vector-bloat",
    title: "Grounded Gemini Concierges Without Unnecessary Vector Database Bloat",
    excerpt: "When your service catalog and FAQs fit cleanly in structured context, direct SQL grounding beats brittle embedding pipelines.",
    content: "## Pragmatic AI Grounding\n\nMany teams reach for vector databases far too early. For focused service studios and B2B catalogs, querying live published services and FAQs directly from PostgreSQL guarantees **zero stale embeddings** and instant CMS updates.\n\n### Key Controls\n- Enforce per-IP burst and daily rate limits\n- Persist full transcripts for admin quality review\n- Stream responses directly for crisp perceived speed",
    category: "Applied AI",
    tags: ["Gemini", "AI SDK", "PostgreSQL"],
    authorName: "SSL Logics AI Practice",
    coverUrl: null,
    status: "PUBLISHED" as PublishStatus,
    publishedAt: NOW,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "post-3",
    slug: "hardening-public-audit-and-uptime-endpoints",
    title: "Preventing SSRF in Website Audit & Uptime Monitoring Endpoints",
    excerpt: "Why checking the URL string isn't enough—and how DNS validation plus per-redirect IP filtering closes cloud metadata risks.",
    content: "## Defense-in-Depth Against SSRF\n\nAny endpoint that fetches user-supplied URLs must validate DNS answers and every redirect hop against private, loopback, link-local, and cloud metadata ranges (`169.254.169.254`).\n\n### Our Checklist\n- Reject non-HTTP(S) schemes and embedded credentials\n- Resolve DNS records and verify every IP is public unicast\n- Follow redirects manually and re-validate every `Location` target",
    category: "Security",
    tags: ["Security", "SSRF", "Node.js"],
    authorName: "SSL Logics Security Team",
    coverUrl: null,
    status: "PUBLISHED" as PublishStatus,
    publishedAt: NOW,
    createdAt: NOW,
    updatedAt: NOW,
  },
];

export const FALLBACK_TESTIMONIALS = [
  {
    id: "test-1",
    clientName: "Daniel Mercer",
    role: "Chief Operating Officer",
    company: "Apex Logistics (Sample Preview)",
    serviceSlug: "erp-management-system",
    rating: 5,
    quote: "SSL Logics consolidated six messy warehouse tools into one crisp ERP in nine weeks. Our team adopted it on day one.",
    avatarUrl: null,
    videoUrl: null,
    status: "PUBLISHED" as PublishStatus,
    createdAt: NOW,
  },
  {
    id: "test-2",
    clientName: "Nadia Al-Mansoor",
    role: "VP of Digital Growth",
    company: "Meridian SaaS (Sample Preview)",
    serviceSlug: "seo",
    rating: 5,
    quote: "Rarely do you find a studio that understands both luxury visual craft and deep technical SEO at the code level.",
    avatarUrl: null,
    videoUrl: null,
    status: "PUBLISHED" as PublishStatus,
    createdAt: NOW,
  },
  {
    id: "test-3",
    clientName: "Tariq Mahmood",
    role: "Head of Customer Experience",
    company: "Lumina Commerce (Sample Preview)",
    serviceSlug: "ai-chatbot",
    rating: 5,
    quote: "Our Gemini concierge answers pre-sales questions in under two seconds and routes qualified leads directly into our pipeline.",
    avatarUrl: null,
    videoUrl: null,
    status: "PUBLISHED" as PublishStatus,
    createdAt: NOW,
  },
];

export const FALLBACK_CLIENT_LOGOS = [
  { id: "cl-1", name: "Apex Logistics", logoUrl: "/brand/ssl-logics-light.svg", website: "https://example.com", sortOrder: 1, status: "PUBLISHED" as PublishStatus },
  { id: "cl-2", name: "Lumina Commerce", logoUrl: "/brand/ssl-logics-light.svg", website: "https://example.com", sortOrder: 2, status: "PUBLISHED" as PublishStatus },
  { id: "cl-3", name: "Meridian SaaS", logoUrl: "/brand/ssl-logics-light.svg", website: "https://example.com", sortOrder: 3, status: "PUBLISHED" as PublishStatus },
];

export const FALLBACK_TEAM = [
  {
    id: "team-1",
    name: "Bilal Ahmed",
    role: "Principal Systems Architect",
    bio: "Leads full-stack Next.js, TypeScript, and PostgreSQL ERP architecture with a focus on sub-second performance and clean security boundaries.",
    photoUrl: null,
    linkedinUrl: "https://linkedin.com",
    sortOrder: 1,
    status: "PUBLISHED" as PublishStatus,
  },
  {
    id: "team-2",
    name: "Ayesha Siddiqui",
    role: "Head of Applied AI & Data",
    bio: "Designs grounded LLM assistants, automated ELT pipelines, and academic FYP/thesis AI research mentorship programs.",
    photoUrl: null,
    linkedinUrl: "https://linkedin.com",
    sortOrder: 2,
    status: "PUBLISHED" as PublishStatus,
  },
  {
    id: "team-3",
    name: "Hamza Farooq",
    role: "Creative & Growth Director",
    bio: "Pairs luxury 3D web craft with technical SEO, conversion copywriting, and full-funnel revenue attribution.",
    photoUrl: null,
    linkedinUrl: "https://linkedin.com",
    sortOrder: 3,
    status: "PUBLISHED" as PublishStatus,
  },
];

export const FALLBACK_CAREERS = [
  {
    id: "job-1",
    slug: "frontend-developer",
    title: "Senior Frontend & Creative WebGL Developer",
    location: "Remote (Global)",
    type: "Full-Time",
    description: "## About the Role\n\nJoin SSL Logics to craft ultra-fluid Next.js, TypeScript, and Three.js interfaces for flagship enterprise and startup products.\n\n### What You Will Do\n- Build accessible, responsive UI architectures in React 19 & Tailwind CSS 4\n- Collaborate on procedural Three.js shaders and interactive motion\n- Maintain sub-2.5s LCP and clean Lighthouse scores\n\n### Requirements\n- 3+ years production TypeScript and React experience\n- Deep eye for luxury visual hierarchy, typography, and motion",
    status: "PUBLISHED" as PublishStatus,
    createdAt: NOW,
  },
  {
    id: "job-2",
    slug: "ai-automation-engineer",
    title: "Applied AI & Full-Stack Automation Engineer",
    location: "Remote / Hybrid",
    type: "Full-Time",
    description: "## About the Role\n\nArchitect grounded Gemini assistants, deterministic AI workflows, and PostgreSQL data pipelines for mid-market clients.\n\n### Requirements\n- Strong TypeScript / Python production background\n- Experience building reliable tool-calling and structured LLM pipelines",
    status: "PUBLISHED" as PublishStatus,
    createdAt: NOW,
  },
];

export const FALLBACK_FAQS = [
  {
    id: "faq-1",
    question: "How does SSL Logics price custom software and digital projects?",
    answer: "Every engagement starts with a transparent scope estimate. You can use our interactive Quote Estimator on the Pricing page for an instant budget range based on selected services, tier, and timeline, followed by a fixed-milestone proposal.",
    category: "pricing",
    sortOrder: 1,
    status: "PUBLISHED" as PublishStatus,
  },
  {
    id: "faq-2",
    question: "What industries and company stages do you work with?",
    answer: "We partner with ambitious startups, mid-market enterprises, e-commerce operators, and research teams across SaaS, logistics, healthcare, fintech, retail, and education.",
    category: "general",
    sortOrder: 2,
    status: "PUBLISHED" as PublishStatus,
  },
  {
    id: "faq-3",
    question: "Do we own 100% of the source code and intellectual property?",
    answer: "Yes. Upon milestone completion, all bespoke source code, design tokens, database schemas, and documentation transfer completely to your organization.",
    category: "technical",
    sortOrder: 3,
    status: "PUBLISHED" as PublishStatus,
  },
  {
    id: "faq-4",
    question: "How quickly can SSL Logics launch an MVP or custom ERP?",
    answer: "Flagship websites and AI chatbots typically ship in 3 to 6 weeks. Custom SaaS applications and ERP platforms launch in phased 6 to 14 week milestones so your team sees production software early.",
    category: "general",
    sortOrder: 4,
    status: "PUBLISHED" as PublishStatus,
  },
  {
    id: "faq-5",
    question: "How does your FYP & Thesis Mentorship program work?",
    answer: "Our senior engineers mentor students through architecture planning, weekly code reviews, dataset & model evaluation, and defense rehearsals so you build real engineering fluency alongside a standout project.",
    category: "academic",
    sortOrder: 5,
    status: "PUBLISHED" as PublishStatus,
  },
  {
    id: "faq-6",
    question: "Can you audit and optimize an existing slow website or legacy codebase?",
    answer: "Yes. Start with our Free Website Audit or engage our System Optimization team for SQL profiling, Core Web Vitals remediation, and modern Next.js migration.",
    category: "technical",
    sortOrder: 6,
    status: "PUBLISHED" as PublishStatus,
  },
  {
    id: "faq-7",
    question: "How do I track a support request after submitting a ticket?",
    answer: "When you open a ticket on our Support page, you receive a unique ticket code and private access link. Bookmark that link to view status updates and exchange messages directly with our support engineers—no account required.",
    category: "support",
    sortOrder: 7,
    status: "PUBLISHED" as PublishStatus,
  },
  {
    id: "faq-8",
    question: "Do you provide ongoing hosting, security updates, and SLA support?",
    answer: "Yes. Our Maintenance, Hosting & Security retainers include 24/7 uptime monitoring, automated daily database backups, security patching, and guaranteed incident response SLAs.",
    category: "support",
    sortOrder: 8,
    status: "PUBLISHED" as PublishStatus,
  },
];

export const FALLBACK_PAGES: Record<
  string,
  { id: string; slug: string; title: string; content: string; status: PublishStatus; updatedAt: Date }
> = {
  about: {
    id: "page-about",
    slug: "about",
    title: "About SSL Logics",
    content: `## Precision Engineering Meets Luxury Digital Craft

SSL Logics is an independent technology studio built around a simple conviction: **software should feel effortless, run instantaneously, and generate measurable business leverage.**

### Our Philosophy
Most agencies separate engineering from visual craft and growth strategy. We unite all three under one roof—pairing TypeScript systems architects, applied AI engineers, growth strategists, and visual designers in tight, senior-led squads.

### What Sets Us Apart
- **Architecture First:** Every web platform, ERP, and AI pipeline is designed for longevity, maintainability, and security from line one.
- **Cinematic Performance:** We craft expressive 3D and interactive experiences without sacrificing sub-second load times or accessibility.
- **Transparent Execution:** Weekly production demos, clear milestone pricing, and zero vendor lock-in.

### Ready to Build?
Explore our [20 specialized services](/services), estimate your investment on our [Pricing calculator](/pricing), or [schedule a direct consultation](/contact).`,
    status: "PUBLISHED",
    updatedAt: NOW,
  },
  privacy: {
    id: "page-privacy",
    slug: "privacy",
    title: "Privacy Policy",
    content: `## Privacy Policy

*Last updated: December 2026*

SSL Logics respects your privacy and collects only the minimum information required to respond to your inquiries, deliver requested estimates or audits, and operate this website securely.

### 1. Information You Provide
When you submit a contact form, quote request, FYP mentorship inquiry, website audit, career application, newsletter signup, or support ticket, we store the details you submit solely to fulfill your request.

### 2. Automated Technical Signals
We use privacy-respecting rate limiting (storing only one-way cryptographic hashes of IP addresses) and Cloudflare Turnstile to protect public forms from automated abuse. We do not sell personal data to third parties.

### 3. File Uploads
Attachments such as CVs submitted via career applications are stored in private, encrypted object storage with short-lived access links restricted to authorized SSL Logics personnel.

### 4. Data Retention & Your Rights
You may request access to, correction of, or deletion of your inquiry data at any time by contacting us via our [Contact page](/contact), or unsubscribe from newsletters using the one-click link in any email.`,
    status: "PUBLISHED",
    updatedAt: NOW,
  },
  terms: {
    id: "page-terms",
    slug: "terms",
    title: "Terms of Service",
    content: `## Terms of Service

*Last updated: December 2026*

By accessing or using the SSL Logics website and online tools (including the Quote Estimator, Free Website Audit, Support Ticket portal, and AI Assistant), you agree to these terms.

### 1. Informational Estimates
Pricing ranges generated by the online Quote Estimator and automated insights from the Free Website Audit or AI Assistant are informational estimates. Final deliverables, timelines, and fees are governed solely by a signed Statement of Work (SOW).

### 2. Acceptable Use
You agree not to misuse public endpoints, submit unlawful content, attempt unauthorized access to administrative systems, or submit third-party URLs you are not authorized to audit.

### 3. Intellectual Property
All branding, 3D visual assets, copy, and code on this site belong to SSL Logics unless otherwise noted. Client project IP ownership is defined in each engagement agreement.

### 4. Limitation of Liability
This site is provided on an "as-is" basis. To the fullest extent permitted by law, SSL Logics is not liable for indirect or consequential damages arising from site usage.`,
    status: "PUBLISHED",
    updatedAt: NOW,
  },
  cookies: {
    id: "page-cookies",
    slug: "cookies",
    title: "Cookie Policy",
    content: `## Cookie Policy

*Last updated: December 2026*

SSL Logics keeps cookie usage strictly minimal and transparent.

### 1. Essential Cookies
- **Consent Preference:** Remembers your cookie banner preference so we do not prompt you repeatedly.
- **Motion Preference:** Stored locally in your browser if you toggle reduced motion.
- **Admin Session Cookie:** Used strictly on \`/admin\` routes (\`HttpOnly\`, \`Secure\`, \`SameSite=Lax\`) for authorized administrators.

### 2. Bot Protection
Public forms may load Cloudflare Turnstile, which sets strictly necessary security tokens to distinguish human visitors from automated bots.

### 3. Managing Preferences
You can update your cookie preference at any time or clear cookies through your browser settings.`,
    status: "PUBLISHED",
    updatedAt: NOW,
  },
};

// Resilient query helpers (PostgreSQL first -> rich fallback catalog if DB is offline)

export async function getPublishedServices(opts?: { featured?: boolean; category?: string }) {
  try {
    return await db.service.findMany({
      where: {
        status: "PUBLISHED",
        ...(opts?.featured ? { isFeatured: true } : {}),
        ...(opts?.category ? { category: opts.category as ServiceCategory } : {}),
      },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
  } catch {
    return FALLBACK_SERVICES.filter((s) => {
      if (opts?.featured && !s.isFeatured) return false;
      if (opts?.category && s.category !== opts.category) return false;
      return true;
    });
  }
}

export async function getPublishedServiceBySlug(slug: string) {
  try {
    return await db.service.findFirst({ where: { slug, status: "PUBLISHED" } });
  } catch {
    return FALLBACK_SERVICES.find((s) => s.slug === slug) ?? null;
  }
}

export async function getPublishedHeroSlides() {
  try {
    const rows = await db.heroSlide.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { sortOrder: "asc" },
    });
    return rows.length ? rows : FALLBACK_HERO_SLIDES;
  } catch {
    return FALLBACK_HERO_SLIDES;
  }
}

export async function getPublishedCaseStudies(take?: number) {
  try {
    return await db.caseStudy.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      ...(take ? { take } : {}),
    });
  } catch {
    return take ? FALLBACK_CASE_STUDIES.slice(0, take) : FALLBACK_CASE_STUDIES;
  }
}

export async function getPublishedCaseStudyBySlug(slug: string) {
  try {
    return await db.caseStudy.findFirst({ where: { slug, status: "PUBLISHED" } });
  } catch {
    return FALLBACK_CASE_STUDIES.find((c) => c.slug === slug) ?? null;
  }
}

export async function getPublishedPosts(take?: number) {
  try {
    return await db.blogPost.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      ...(take ? { take } : {}),
    });
  } catch {
    return take ? FALLBACK_POSTS.slice(0, take) : FALLBACK_POSTS;
  }
}

export async function getPublishedPostBySlug(slug: string) {
  try {
    return await db.blogPost.findFirst({ where: { slug, status: "PUBLISHED" } });
  } catch {
    return FALLBACK_POSTS.find((p) => p.slug === slug) ?? null;
  }
}

export async function getPublishedTestimonials(take?: number) {
  try {
    return await db.testimonial.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { createdAt: "desc" },
      ...(take ? { take } : {}),
    });
  } catch {
    return take ? FALLBACK_TESTIMONIALS.slice(0, take) : FALLBACK_TESTIMONIALS;
  }
}

export async function getPublishedClientLogos() {
  try {
    return await db.clientLogo.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { sortOrder: "asc" },
    });
  } catch {
    return FALLBACK_CLIENT_LOGOS;
  }
}

export async function getPublishedTeamMembers() {
  try {
    return await db.teamMember.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { sortOrder: "asc" },
    });
  } catch {
    return FALLBACK_TEAM;
  }
}

export async function getPublishedCareers() {
  try {
    return await db.career.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { createdAt: "desc" },
    });
  } catch {
    return FALLBACK_CAREERS;
  }
}

export async function getPublishedCareerBySlug(slug: string) {
  try {
    return await db.career.findFirst({ where: { slug, status: "PUBLISHED" } });
  } catch {
    return FALLBACK_CAREERS.find((c) => c.slug === slug) ?? null;
  }
}

export async function getPublishedFaqs(take?: number) {
  try {
    return await db.faq.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { sortOrder: "asc" },
      ...(take ? { take } : {}),
    });
  } catch {
    return take ? FALLBACK_FAQS.slice(0, take) : FALLBACK_FAQS;
  }
}

export async function getPublishedPageBySlug(slug: string) {
  try {
    return await db.page.findFirst({ where: { slug, status: "PUBLISHED" } });
  } catch {
    return FALLBACK_PAGES[slug] ?? null;
  }
}
