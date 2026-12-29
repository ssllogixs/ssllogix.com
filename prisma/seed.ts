import "dotenv/config";
import argon2 from "argon2";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, ServiceCategory, PublishStatus } from "../src/generated/prisma/client";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const SERVICES: Array<{
  slug: string;
  name: string;
  category: ServiceCategory;
  shortPitch: string;
  description: string;
  deliverables: string[];
  techStack: string[];
  icon: string;
  basePriceUsd: number;
  isFeatured: boolean;
  sortOrder: number;
}> = [
  {
    slug: "web-development",
    name: "Web Development",
    category: ServiceCategory.SOFTWARE_ERP,
    shortPitch: "Bespoke, high-velocity web platforms engineered for luxury conversion and sub-second speed.",
    description:
      "We architect and deliver mission-critical web applications, SaaS platforms, and flagship digital experiences with precision TypeScript engineering, edge caching, and cinematic user interfaces.",
    deliverables: ["Architecture blueprint", "Responsive Next.js frontend", "REST/GraphQL API layer", "CI/CD & telemetry setup", "Core Web Vitals tuning"],
    techStack: ["Next.js", "TypeScript", "React", "PostgreSQL", "Tailwind CSS", "Three.js"],
    icon: "globe",
    basePriceUsd: 3500,
    isFeatured: true,
    sortOrder: 1,
  },
  {
    slug: "app-development",
    name: "App Development",
    category: ServiceCategory.SOFTWARE_ERP,
    shortPitch: "Native-feel iOS and Android applications built for fluid 60fps interactions and offline reliability.",
    description:
      "From consumer flagships to enterprise field apps, we build resilient cross-platform and native mobile applications backed by real-time cloud synchronization and biometric security.",
    deliverables: ["Product UX prototype", "iOS & Android builds", "Push & real-time sync", "App Store & Play Store submission"],
    techStack: ["React Native", "Expo", "Swift", "Kotlin", "TypeScript", "PostgreSQL"],
    icon: "smartphone",
    basePriceUsd: 5500,
    isFeatured: false,
    sortOrder: 2,
  },
  {
    slug: "erp-management-system",
    name: "ERP Management System",
    category: ServiceCategory.SOFTWARE_ERP,
    shortPitch: "Unified operations platforms connecting inventory, finance, HR, and executive reporting in real time.",
    description:
      "Eliminate spreadsheet sprawl with a custom ERP engineered around your exact operational workflows, role-based approvals, multi-branch ledger controls, and executive analytics.",
    deliverables: ["Process mapping & schema", "Inventory, HR & finance modules", "RBAC & audit trail", "Data migration & staff training"],
    techStack: ["Next.js", "PostgreSQL", "Prisma", "Node.js", "Redis", "Docker"],
    icon: "layers",
    basePriceUsd: 8000,
    isFeatured: true,
    sortOrder: 3,
  },
  {
    slug: "system-optimization",
    name: "System Optimization",
    category: ServiceCategory.SOFTWARE_ERP,
    shortPitch: "Deep profiling, database indexing, and architecture modernization to cut latency and cloud spend.",
    description:
      "We diagnose slow queries, memory leaks, bloated bundles, and fragile legacy services—delivering measurable reductions in p95 response times and monthly infrastructure cost.",
    deliverables: ["Performance audit report", "SQL & index tuning", "Caching & CDN architecture", "Load-test benchmark before/after"],
    techStack: ["PostgreSQL", "Redis", "Cloudflare", "OpenTelemetry", "Node.js"],
    icon: "gauge",
    basePriceUsd: 2200,
    isFeatured: false,
    sortOrder: 4,
  },
  {
    slug: "ai-automation",
    name: "AI Automation",
    category: ServiceCategory.DATA_AI,
    shortPitch: "Intelligent workflow pipelines that automate triage, document extraction, and operational handoffs.",
    description:
      "We embed reliable LLM agents and deterministic workflows into your CRM, ERP, and support queues—saving hundreds of manual hours while maintaining human-in-the-loop governance.",
    deliverables: ["Automation ROI blueprint", "Production AI workflows", "Guardrails & evaluation suite", "Monitoring dashboard"],
    techStack: ["Gemini API", "Vercel AI SDK", "Python", "TypeScript", "n8n", "PostgreSQL"],
    icon: "cpu",
    basePriceUsd: 4000,
    isFeatured: true,
    sortOrder: 5,
  },
  {
    slug: "ai-chatbot",
    name: "AI Chatbot",
    category: ServiceCategory.DATA_AI,
    shortPitch: "Grounded, brand-safe AI concierges trained on your services, catalog, and support playbooks.",
    description:
      "Deploy an always-on conversational assistant that answers complex visitor questions accurately, qualifies leads, books consultations, and hands off edge cases to your team seamlessly.",
    deliverables: ["Knowledge grounding pipeline", "Custom brand UI widget", "Lead capture & handoff", "Transcript analytics"],
    techStack: ["Gemini", "AI SDK", "Next.js", "PostgreSQL", "Zod"],
    icon: "bot",
    basePriceUsd: 2800,
    isFeatured: true,
    sortOrder: 6,
  },
  {
    slug: "data-analysis",
    name: "Data Analysis",
    category: ServiceCategory.DATA_AI,
    shortPitch: "Executive BI dashboards and statistical modeling that turn raw operational logs into crisp decisions.",
    description:
      "We uncover revenue leaks, cohort retention patterns, and operational bottlenecks through rigorous statistical analysis and live executive dashboards your team actually uses.",
    deliverables: ["KPI taxonomy & data audit", "Interactive BI dashboards", "Cohort & forecast models", "Executive insight deck"],
    techStack: ["Python", "SQL", "Power BI", "Looker", "Recharts", "PostgreSQL"],
    icon: "bar-chart-3",
    basePriceUsd: 2400,
    isFeatured: false,
    sortOrder: 7,
  },
  {
    slug: "data-engineering",
    name: "Data Engineering",
    category: ServiceCategory.DATA_AI,
    shortPitch: "Fault-tolerant ETL/ELT pipelines and modern warehouses built for clean, trustworthy analytics.",
    description:
      "We design automated ingestion, transformation, and validation pipelines that unify disparate SaaS, ERP, and telemetry sources into a single governed source of truth.",
    deliverables: ["Warehouse architecture", "Automated ELT pipelines", "Data quality tests", "Lineage & alerting"],
    techStack: ["Python", "dbt", "Airflow", "PostgreSQL", "BigQuery", "Cloudflare R2"],
    icon: "database",
    basePriceUsd: 4800,
    isFeatured: false,
    sortOrder: 8,
  },
  {
    slug: "data-management",
    name: "Data Management",
    category: ServiceCategory.DATA_AI,
    shortPitch: "Governance, deduplication, backup automation, and compliance controls for enterprise datasets.",
    description:
      "Protect your organization's most valuable asset with structured data catalogs, retention policies, encrypted backup drills, and master data harmonization.",
    deliverables: ["Data governance policy", "Master data cleansing", "Automated backup & DR plan", "Access control matrix"],
    techStack: ["PostgreSQL", "AWS/R2", "SQL", "Terraform", "Encryption KMS"],
    icon: "hard-drive",
    basePriceUsd: 2600,
    isFeatured: false,
    sortOrder: 9,
  },
  {
    slug: "seo",
    name: "SEO",
    category: ServiceCategory.DIGITAL_GROWTH,
    shortPitch: "Technical, structural, and authority SEO engineered to compound high-intent organic pipeline.",
    description:
      "We combine crawl architecture, structured JSON-LD schemas, Core Web Vitals excellence, and editorial topic clusters to capture commercial search intent across competitive markets.",
    deliverables: ["Technical SEO audit & fixes", "Keyword & intent roadmap", "Schema & on-page optimization", "Monthly rank & revenue report"],
    techStack: ["Next.js Metadata", "JSON-LD", "Search Console", "Ahrefs", "GA4"],
    icon: "search",
    basePriceUsd: 1600,
    isFeatured: true,
    sortOrder: 10,
  },
  {
    slug: "digital-marketing",
    name: "Digital Marketing",
    category: ServiceCategory.DIGITAL_GROWTH,
    shortPitch: "Full-funnel acquisition systems aligning positioning, landing experiences, and lifecycle automation.",
    description:
      "Move beyond disconnected campaigns with an integrated growth architecture spanning conversion-rate optimization, multi-channel attribution, and automated nurture sequences.",
    deliverables: ["Go-to-market growth plan", "Conversion funnel design", "Email & lifecycle flows", "Attribution dashboard"],
    techStack: ["GA4", "Resend", "Meta Pixel", "Google Tag Manager", "CRM"],
    icon: "trending-up",
    basePriceUsd: 2000,
    isFeatured: false,
    sortOrder: 11,
  },
  {
    slug: "social-media-marketing",
    name: "Social Media Marketing",
    category: ServiceCategory.DIGITAL_GROWTH,
    shortPitch: "Editorial brand storytelling and community momentum built for LinkedIn, Instagram, and X.",
    description:
      "We craft luxury visual systems, executive thought-leadership calendars, and short-form video concepts that elevate authority and generate inbound conversations.",
    deliverables: ["Channel voice & visual kit", "Monthly content calendar", "Short-form & carousel assets", "Community & engagement reporting"],
    techStack: ["Figma", "After Effects", "LinkedIn", "Instagram", "Analytics"],
    icon: "share-2",
    basePriceUsd: 1400,
    isFeatured: false,
    sortOrder: 12,
  },
  {
    slug: "paid-ads-ppc",
    name: "Paid Ads & PPC",
    category: ServiceCategory.DIGITAL_GROWTH,
    shortPitch: "Precision-targeted Google, Meta, and LinkedIn campaigns engineered around net ROAS and CAC.",
    description:
      "Every ad dollar is tracked to qualified pipeline. We manage creative testing, negative keyword hygiene, landing page pairing, and real-time bid strategy.",
    deliverables: ["Account & tracking setup", "Ad creative & copy variants", "Weekly bid & audience tuning", "ROAS & pipeline dashboard"],
    techStack: ["Google Ads", "Meta Ads", "LinkedIn Campaign Manager", "Server-side CAPI"],
    icon: "target",
    basePriceUsd: 1800,
    isFeatured: false,
    sortOrder: 13,
  },
  {
    slug: "graphic-design",
    name: "Graphic Design",
    category: ServiceCategory.CREATIVE_CONTENT,
    shortPitch: "Signature brand identities, pitch decks, and UI visual systems with unmistakable luxury craft.",
    description:
      "From foundational logo systems and typography hierarchies to investor decks and marketing collateral, we design coherent visual languages that command immediate trust.",
    deliverables: ["Brand identity guidelines", "Custom iconography & typography", "Investor & sales decks", "Social & print templates"],
    techStack: ["Figma", "Illustrator", "Photoshop", "Blender", "Design Tokens"],
    icon: "palette",
    basePriceUsd: 1500,
    isFeatured: false,
    sortOrder: 14,
  },
  {
    slug: "blogging",
    name: "Blogging",
    category: ServiceCategory.CREATIVE_CONTENT,
    shortPitch: "Research-backed technical and industry articles structured to rank, educate, and convert.",
    description:
      "Our specialist writers interview your domain experts and produce authoritative long-form articles optimized for both human decision-makers and modern search engines.",
    deliverables: ["Editorial cluster strategy", "SEO-structured long-form posts", "Custom diagrams & visuals", "CMS publishing & internal links"],
    techStack: ["Markdown", "CMS", "SEO Briefs", "Editorial QA"],
    icon: "book-open",
    basePriceUsd: 1000,
    isFeatured: false,
    sortOrder: 15,
  },
  {
    slug: "content-writing",
    name: "Content Writing",
    category: ServiceCategory.CREATIVE_CONTENT,
    shortPitch: "Sharp conversion copy for landing pages, whitepapers, product UI, and email sequences.",
    description:
      "Clear positioning wins deals. We distill complex technical capabilities into persuasive, jargon-free narratives that speak directly to executive buyers.",
    deliverables: ["Messaging & positioning matrix", "Website & landing page copy", "Case study narratives", "Sales & onboarding emails"],
    techStack: ["Copywriting Frameworks", "UX Writing", "Brand Voice Guide"],
    icon: "pen-tool",
    basePriceUsd: 1100,
    isFeatured: false,
    sortOrder: 16,
  },
  {
    slug: "maintenance-hosting-security",
    name: "Maintenance, Hosting & Security",
    category: ServiceCategory.SECURITY_QA_SUPPORT,
    shortPitch: "24/7 uptime monitoring, hardened cloud hosting, daily backups, and proactive patching.",
    description:
      "Keep your digital infrastructure resilient against downtime and threats. We manage cloud deployments, SSL/WAF rules, dependency security patches, and automated incident alerts.",
    deliverables: ["Managed cloud & WAF setup", "24/7 uptime & latency alerts", "Automated daily DB backups", "Monthly security & patch report"],
    techStack: ["Cloudflare", "PostgreSQL", "Docker", "Linux", "CSP/HSTS"],
    icon: "shield",
    basePriceUsd: 900,
    isFeatured: false,
    sortOrder: 17,
  },
  {
    slug: "quality-assurance",
    name: "Quality Assurance",
    category: ServiceCategory.SECURITY_QA_SUPPORT,
    shortPitch: "Automated Playwright E2E suites, API contract testing, and security regression checks.",
    description:
      "Ship with calm confidence. Our QA engineers build repeatable test harnesses covering critical user journeys, responsive layouts, accessibility, and edge-case failure modes.",
    deliverables: ["Test plan & risk matrix", "Playwright E2E automation", "API & load test suites", "Defect triage & sign-off"],
    techStack: ["Playwright", "Vitest", "Postman", "Lighthouse", "OWASP"],
    icon: "check-circle-2",
    basePriceUsd: 1800,
    isFeatured: false,
    sortOrder: 18,
  },
  {
    slug: "customer-support",
    name: "Customer Support",
    category: ServiceCategory.SECURITY_QA_SUPPORT,
    shortPitch: "Dedicated technical helpdesk operations, SLA ticket triage, and knowledge-base engineering.",
    description:
      "Deliver responsive, knowledgeable customer care backed by structured SLA tracking, escalation workflows, and living documentation that reduces repeat ticket volume.",
    deliverables: ["Helpdesk & SLA setup", "Tier 1–2 technical triage", "Self-serve knowledge base", "Weekly CSAT & resolution report"],
    techStack: ["Ticket Engine", "SLA Workflows", "AI Assist", "Knowledge Base"],
    icon: "headphones",
    basePriceUsd: 1300,
    isFeatured: false,
    sortOrder: 19,
  },
  {
    slug: "fyp-thesis-assistance",
    name: "FYP & Thesis Assistance",
    category: ServiceCategory.ACADEMIC,
    shortPitch: "End-to-end engineering mentorship, architecture guidance, and research methodology for final-year projects.",
    description:
      "We mentor undergraduate and graduate students through topic scoping, dataset engineering, full-stack or AI prototype architecture, evaluation methodology, and defense readiness—strictly focused on genuine learning and academic integrity.",
    deliverables: ["Topic & architecture mentoring", "Weekly technical code reviews", "Experiment & evaluation design", "Defense presentation coaching"],
    techStack: ["Python", "PyTorch", "Next.js", "PostgreSQL", "LaTeX", "Git"],
    icon: "graduation-cap",
    basePriceUsd: 650,
    isFeatured: true,
    sortOrder: 20,
  },
];

const HERO_SLIDES = [
  {
    eyebrow: "SIGNATURE SOFTWARE & DIGITAL ENGINEERING",
    headline: "Architecting Digital Systems Built to Outlast Markets",
    subline: "Custom web platforms, enterprise ERPs, and luxury brand experiences engineered with surgical precision and cinematic motion.",
    ctaLabel: "Estimate Your Project",
    ctaHref: "/pricing",
    scene: "rocket",
    sortOrder: 1,
    status: PublishStatus.PUBLISHED,
  },
  {
    eyebrow: "APPLIED AI & DATA INTELLIGENCE",
    headline: "Autonomous AI Workflows Grounded in Your Operations",
    subline: "From bespoke Gemini concierges to resilient ELT pipelines, we turn fragmented data into compounding operational leverage.",
    ctaLabel: "Explore AI Systems",
    ctaHref: "/services/ai-automation",
    scene: "neural",
    sortOrder: 2,
    status: PublishStatus.PUBLISHED,
  },
  {
    eyebrow: "COMPOUNDING DIGITAL GROWTH",
    headline: "Precision SEO & Acquisition Engineered for Revenue",
    subline: "Technical search architecture, high-converting funnels, and data-backed campaigns designed for measurable market share.",
    ctaLabel: "Request Free Audit",
    ctaHref: "/free-audit",
    scene: "growth",
    sortOrder: 3,
    status: PublishStatus.PUBLISHED,
  },
  {
    eyebrow: "SECURITY, QA & RELIABILITY",
    headline: "Zero-Compromise Infrastructure, Hardened Around the Clock",
    subline: "Automated Playwright verification, hardened cloud architecture, and real-time uptime telemetry protecting every release.",
    ctaLabel: "View Security Services",
    ctaHref: "/services/maintenance-hosting-security",
    scene: "shield",
    sortOrder: 4,
    status: PublishStatus.PUBLISHED,
  },
  {
    eyebrow: "CREATIVE CRAFT & ACADEMIC MENTORSHIP",
    headline: "From Flagship Brand Systems to Distinction-Level Research",
    subline: "Unmistakable visual design and structured FYP & thesis engineering mentorship delivered by senior practitioners.",
    ctaLabel: "Start a Conversation",
    ctaHref: "/contact",
    scene: "prism",
    sortOrder: 5,
    status: PublishStatus.PUBLISHED,
  },
];

const FAQS = [
  {
    question: "How does SSL Logics price custom software and digital projects?",
    answer: "Every engagement starts with a transparent scope estimate. You can use our interactive Quote Estimator on the Pricing page for an instant budget range based on selected services, tier, and timeline, followed by a fixed-milestone proposal.",
    category: "pricing",
    sortOrder: 1,
  },
  {
    question: "What industries and company stages do you work with?",
    answer: "We partner with ambitious startups, mid-market enterprises, e-commerce operators, and research teams across SaaS, logistics, healthcare, fintech, retail, and education.",
    category: "general",
    sortOrder: 2,
  },
  {
    question: "Do we own 100% of the source code and intellectual property?",
    answer: "Yes. Upon milestone completion, all bespoke source code, design tokens, database schemas, and documentation transfer completely to your organization.",
    category: "technical",
    sortOrder: 3,
  },
  {
    question: "How quickly can SSL Logics launch an MVP or custom ERP?",
    answer: "Flagship websites and AI chatbots typically ship in 3 to 6 weeks. Custom SaaS applications and ERP platforms launch in phased 6 to 14 week milestones so your team sees production software early.",
    category: "general",
    sortOrder: 4,
  },
  {
    question: "How does your FYP & Thesis Mentorship program work?",
    answer: "Our senior engineers mentor students through architecture planning, weekly code reviews, dataset & model evaluation, and defense rehearsals so you build real engineering fluency alongside a standout project.",
    category: "academic",
    sortOrder: 5,
  },
  {
    question: "Can you audit and optimize an existing slow website or legacy codebase?",
    answer: "Yes. Start with our Free Website Audit or engage our System Optimization team for SQL profiling, Core Web Vitals remediation, and modern Next.js migration.",
    category: "technical",
    sortOrder: 6,
  },
  {
    question: "How do I track a support request after submitting a ticket?",
    answer: "When you open a ticket on our Support page, you receive a unique ticket code and private access link. Bookmark that link to view status updates and exchange messages directly with our support engineers—no account required.",
    category: "support",
    sortOrder: 7,
  },
  {
    question: "Do you provide ongoing hosting, security updates, and SLA support?",
    answer: "Yes. Our Maintenance, Hosting & Security retainers include 24/7 uptime monitoring, automated daily database backups, security patching, and guaranteed incident response SLAs.",
    category: "support",
    sortOrder: 8,
  },
];

const PAGES = [
  {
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
  },
  {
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
  },
  {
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
  },
  {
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
  },
];

const SETTINGS: Record<string, unknown> = {
  brand: {
    name: "SSL Logics",
    tagline: "Luxury Software, AI & Digital Growth Studio",
    logoLightUrl: "/brand/ssl-logics-light.svg",
    logoDarkUrl: "/brand/ssl-logics-dark.svg",
    accentLabel: "Precision Engineered",
  },
  theme: {
    navy: "#050D26",
    midnight: "#0B1A42",
    royal: "#0033A8",
    electric: "#006BFF",
    cyan: "#00D4FF",
    orange: "#FF5A00",
    amber: "#FFA800",
    ice: "#F4F7FC",
  },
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
      { label: "Pricing", href: "/pricing" },
      { label: "FYP Mentorship", href: "/fyp-assistance" },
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
  pricing: {
    tiers: {
      starter: { label: "Starter", multiplier: 1.0, description: "Essential launch architecture & core deliverables" },
      growth: { label: "Growth", multiplier: 1.35, description: "Expanded integrations, analytics & conversion polish" },
      enterprise: { label: "Enterprise", multiplier: 1.85, description: "Custom SLA, security hardening & dedicated squad" },
    },
    timelines: {
      flexible: { label: "Flexible (8–12+ wks)", multiplier: 0.95 },
      standard: { label: "Standard (4–8 wks)", multiplier: 1.0 },
      rush: { label: "Accelerated (2–4 wks)", multiplier: 1.35 },
    },
    rangeLowFactor: 0.9,
    rangeHighFactor: 1.2,
    currency: "USD",
  },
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

async function main() {
  console.log("Seeding SSL Logics database...");

  // 1. Single Admin (password-only, argon2id hash)
  const rawPassword = process.env.ADMIN_PASSWORD || "SSLLogics!Admin2026#";
  if (rawPassword.length < 14) {
    throw new Error("ADMIN_PASSWORD must be at least 14 characters.");
  }
  const passwordHash = await argon2.hash(rawPassword, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 1,
  });

  await prisma.admin.upsert({
    where: { id: 1 },
    update: { passwordHash },
    create: { id: 1, passwordHash, sessionVersion: 1 },
  });
  console.log("✓ Admin account seeded (remove plain ADMIN_PASSWORD from .env in production).");

  // 2. 20 Services
  for (const svc of SERVICES) {
    await prisma.service.upsert({
      where: { slug: svc.slug },
      update: {
        name: svc.name,
        category: svc.category,
        shortPitch: svc.shortPitch,
        description: svc.description,
        deliverables: svc.deliverables,
        techStack: svc.techStack,
        icon: svc.icon,
        basePriceUsd: svc.basePriceUsd,
        isFeatured: svc.isFeatured,
        sortOrder: svc.sortOrder,
        seoTitle: `${svc.name} Services — SSL Logics`,
        seoDescription: svc.shortPitch,
      },
      create: {
        ...svc,
        status: PublishStatus.PUBLISHED,
        seoTitle: `${svc.name} Services — SSL Logics`,
        seoDescription: svc.shortPitch,
      },
    });
  }
  console.log(`✓ ${SERVICES.length} services seeded.`);

  // 3. 5 Hero Slides (replace cleanly if empty)
  const existingSlides = await prisma.heroSlide.count();
  if (existingSlides === 0) {
    await prisma.heroSlide.createMany({ data: HERO_SLIDES });
    console.log(`✓ ${HERO_SLIDES.length} hero slides seeded.`);
  }

  // 4. Pages
  for (const page of PAGES) {
    await prisma.page.upsert({
      where: { slug: page.slug },
      update: { title: page.title, content: page.content },
      create: { ...page, status: PublishStatus.PUBLISHED },
    });
  }
  console.log(`✓ ${PAGES.length} core pages seeded.`);

  // 5. FAQs
  const existingFaqs = await prisma.faq.count();
  if (existingFaqs === 0) {
    await prisma.faq.createMany({
      data: FAQS.map((f) => ({ ...f, status: PublishStatus.PUBLISHED })),
    });
    console.log(`✓ ${FAQS.length} FAQs seeded.`);
  }

  // 6. Default Settings
  for (const [key, value] of Object.entries(SETTINGS)) {
    await prisma.setting.upsert({
      where: { key },
      update: {},
      create: { key, value: value as object },
    });
  }
  console.log(`✓ ${Object.keys(SETTINGS).length} setting groups seeded.`);

  // 7. Placeholder proof items — strictly DRAFT until replaced with real ones
  const existingCases = await prisma.caseStudy.count();
  if (existingCases === 0) {
    await prisma.caseStudy.createMany({
      data: [
        {
          slug: "apex-logistics-erp",
          title: "Unified Multi-Warehouse ERP Transformation",
          clientName: "Apex Logistics (Sample Draft)",
          summary: "Placeholder case study — replace with real client data before publishing.",
          challenge: "Fragmented inventory spreadsheets across 6 regional hubs caused daily reconciliation delays.",
          solution: "Built a custom Next.js + PostgreSQL ERP with real-time barcode ledger sync and automated invoicing.",
          headlineMetric: "3.4× Faster Order Cycle",
          results: [
            { label: "Reconciliation Time", value: "-78%" },
            { label: "Inventory Accuracy", value: "99.7%" },
          ],
          serviceSlugs: ["erp-management-system", "web-development"],
          isFeatured: true,
          status: PublishStatus.DRAFT,
        },
        {
          slug: "lumina-ai-concierge",
          title: "Grounded AI Support & Lead Qualification Concierge",
          clientName: "Lumina Commerce (Sample Draft)",
          summary: "Placeholder case study — replace with real client data before publishing.",
          challenge: "Support teams were overwhelmed with repetitive pre-sales and shipping questions.",
          solution: "Deployed a Gemini-powered assistant grounded on product catalogs with seamless ticket escalation.",
          headlineMetric: "62% Automated Resolution",
          results: [
            { label: "First Response", value: "<2 sec" },
            { label: "Qualified Leads", value: "+41%" },
          ],
          serviceSlugs: ["ai-chatbot", "ai-automation"],
          isFeatured: true,
          status: PublishStatus.DRAFT,
        },
      ],
    });
  }

  const existingTestimonials = await prisma.testimonial.count();
  if (existingTestimonials === 0) {
    await prisma.testimonial.createMany({
      data: [
        {
          clientName: "Sample Client A",
          role: "Chief Operating Officer",
          company: "Draft Partner Corp",
          serviceSlug: "erp-management-system",
          rating: 5,
          quote: "Placeholder testimonial — stays DRAFT until replaced with verified client feedback.",
          status: PublishStatus.DRAFT,
        },
        {
          clientName: "Sample Client B",
          role: "VP of Growth",
          company: "Draft Digital Ltd",
          serviceSlug: "seo",
          rating: 5,
          quote: "Placeholder testimonial — stays DRAFT until replaced with verified client feedback.",
          status: PublishStatus.DRAFT,
        },
      ],
    });
  }

  const existingTeam = await prisma.teamMember.count();
  if (existingTeam === 0) {
    await prisma.teamMember.createMany({
      data: [
        {
          name: "Lead Systems Architect (Draft)",
          role: "Principal Engineer",
          bio: "Replace with real team member bio in Admin -> Content -> Team.",
          sortOrder: 1,
          status: PublishStatus.DRAFT,
        },
      ],
    });
  }

  const existingPosts = await prisma.blogPost.count();
  if (existingPosts === 0) {
    await prisma.blogPost.createMany({
      data: [
        {
          slug: "engineering-sub-second-nextjs-platforms",
          title: "Engineering Sub-Second Next.js Platforms with Persistent WebGL",
          excerpt: "How we pair Server Components, edge caching, and a single Three.js motion clock without compromising Core Web Vitals.",
          content: "## Why One Canvas Wins\n\nMounting a single persistent Three.js `<Canvas>` in the root layout eliminates GPU context teardown between route transitions.\n\n### Practical Guardrails\n- Cap device pixel ratio at `1.5`\n- Pause rendering when `document.hidden` is true\n- Fall back cleanly when `prefers-reduced-motion` is enabled.",
          category: "Engineering",
          tags: ["Next.js", "Three.js", "Performance"],
          authorName: "SSL Logics Editorial",
          status: PublishStatus.DRAFT,
        },
      ],
    });
  }

  // 8. Development-only test records (Career + Subscriber)
  if (process.env.NODE_ENV !== "production") {
    await prisma.career.upsert({
      where: { slug: "frontend-developer" },
      update: {},
      create: {
        slug: "frontend-developer",
        title: "Senior Frontend & Creative WebGL Developer",
        location: "Remote (Global)",
        type: "Full-Time",
        description:
          "## About the Role\n\nJoin SSL Logics to craft ultra-fluid Next.js, TypeScript, and Three.js interfaces for flagship enterprise and startup products.\n\n### What You Will Do\n- Build accessible, responsive UI architectures in React 19 & Tailwind CSS 4\n- Collaborate on procedural Three.js shaders and interactive motion\n- Maintain sub-2.5s LCP and clean Lighthouse scores\n\n### Requirements\n- 3+ years production TypeScript and React experience\n- Deep eye for luxury visual hierarchy, typography, and motion",
        status: PublishStatus.PUBLISHED,
      },
    });

    const sub = await prisma.subscriber.upsert({
      where: { email: "test-subscriber@ssllogics.dev" },
      update: { unsubscribedAt: null },
      create: { email: "test-subscriber@ssllogics.dev" },
    });
    console.log(`✓ Dev career 'frontend-developer' & test subscriber seeded.`);
    console.log(`  → Test unsubToken (for Postman): ${sub.unsubToken}`);
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
