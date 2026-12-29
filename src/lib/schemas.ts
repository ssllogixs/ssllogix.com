import { z } from "zod";

export const slugSchema = z
  .string()
  .min(2)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens only");

export const publishStatusSchema = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]);
export const serviceCategorySchema = z.enum([
  "SOFTWARE_ERP",
  "DATA_AI",
  "DIGITAL_GROWTH",
  "CREATIVE_CONTENT",
  "SECURITY_QA_SUPPORT",
  "ACADEMIC",
]);
export const leadStatusSchema = z.enum(["NEW", "CONTACTED", "PROPOSAL_SENT", "WON", "LOST", "SPAM"]);
export const leadTypeSchema = z.enum(["CONTACT", "QUOTE", "FYP", "AUDIT", "CAREER"]);
export const ticketStatusSchema = z.enum(["OPEN", "IN_PROGRESS", "WAITING_CLIENT", "RESOLVED"]);
export const prioritySchema = z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]);
export const sceneSchema = z.enum(["rocket", "neural", "growth", "shield", "prism"]);

// Auth
export const adminLoginSchema = z.object({
  password: z.string().min(1, "Password is required").max(200),
});

export const adminChangePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required").max(200),
  newPassword: z.string().min(14, "New password must be at least 14 characters").max(200),
});

// Public Forms
export const contactFormSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  message: z.string().trim().min(10).max(4000),
  turnstileToken: z.string().optional().default(""),
});

export const quoteEstimateSchema = z.object({
  serviceSlugs: z.array(z.string().min(1)).min(1, "Select at least one service").max(20),
  tier: z.enum(["starter", "growth", "enterprise"]).default("standard" as never).or(z.string().min(1)),
  timeline: z.enum(["flexible", "standard", "rush"]).default("standard").or(z.string().min(1)),
});

export const quoteSubmitSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  serviceSlugs: z.array(z.string().min(1)).min(1).max(20),
  tier: z.string().trim().min(1).max(40),
  timeline: z.string().trim().min(1).max(40),
  message: z.string().trim().max(4000).optional().default(""),
  turnstileToken: z.string().optional().default(""),
});

export const fypSubmitSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  phone: z.string().trim().min(5).max(40),
  university: z.string().trim().min(2).max(160),
  degreeLevel: z.string().trim().min(2).max(60),
  domain: z.string().trim().min(2).max(100),
  topicTitle: z.string().trim().min(5).max(240),
  deadline: z.string().trim().max(60).optional().or(z.literal("")),
  notes: z.string().trim().max(3000).optional().or(z.literal("")),
  turnstileToken: z.string().optional().default(""),
});

export const auditSubmitSchema = z.object({
  fullName: z.string().trim().max(120).optional().default("Website Owner"),
  email: z.string().trim().email().max(180),
  websiteUrl: z.string().trim().url("Enter a valid https:// or http:// URL").max(300),
  turnstileToken: z.string().optional().default(""),
});

export const uploadPresignSchema = z.object({
  fileName: z.string().trim().min(1).max(200),
  mime: z.enum(["application/pdf", "image/png", "image/jpeg", "image/webp"]),
  size: z.number().int().positive().max(10 * 1024 * 1024, "Max file size is 10 MB"),
  turnstileToken: z.string().optional().default(""),
});

export const careerApplySchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  careerSlug: z.string().trim().min(2).max(120),
  fileKey: z.string().trim().max(300).optional().or(z.literal("")),
  portfolioUrl: z.string().trim().max(300).optional().or(z.literal("")),
  coverNote: z.string().trim().max(3000).optional().or(z.literal("")),
  turnstileToken: z.string().optional().default(""),
});

export const publicTestimonialSchema = z.object({
  clientName: z.string().trim().min(2).max(120),
  role: z.string().trim().min(2).max(120),
  company: z.string().trim().min(2).max(120),
  serviceSlug: z.string().trim().max(120).optional().or(z.literal("")),
  rating: z.number().int().min(1).max(5).default(5),
  quote: z.string().trim().min(15).max(1500),
  turnstileToken: z.string().optional().default(""),
});

export const newsletterSubscribeSchema = z.object({
  email: z.string().trim().email().max(180),
  turnstileToken: z.string().optional().default(""),
});

export const newsletterUnsubscribeSchema = z.object({
  token: z.string().trim().min(4).max(200),
});

export const chatRequestSchema = z.object({
  visitorId: z.string().trim().min(4).max(120),
  message: z.string().trim().min(1).max(2000),
  leadEmail: z.string().trim().email().max(180).optional(),
});

// Support Tickets
export const ticketCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  subject: z.string().trim().min(4).max(200),
  message: z.string().trim().min(10).max(4000),
  priority: prioritySchema.optional().default("MEDIUM"),
  turnstileToken: z.string().optional().default(""),
});

export const ticketMessageSchema = z.object({
  body: z.string().trim().min(1).max(4000),
});

// Admin Operations
export const leadUpdateSchema = z.object({
  status: leadStatusSchema.optional(),
  adminNote: z.string().max(4000).nullable().optional(),
});

export const ticketUpdateSchema = z.object({
  status: ticketStatusSchema.optional(),
  priority: prioritySchema.optional(),
});

export const adminMediaPresignSchema = z.object({
  fileName: z.string().trim().min(1).max(200),
  mime: z.enum(["application/pdf", "image/png", "image/jpeg", "image/webp"]),
  size: z.number().int().positive().max(10 * 1024 * 1024),
});

export const adminMediaCreateSchema = z.object({
  key: z.string().trim().min(3).max(300),
  url: z.string().trim().url().max(600).optional(),
  mime: z.string().trim().min(3).max(100).optional(),
  size: z.number().int().nonnegative().optional(),
  alt: z.string().trim().max(300).optional().default(""),
});

export const adminSettingUpdateSchema = z.object({
  value: z.unknown(),
});

// Admin CRUD Schemas
export const serviceCreateSchema = z.object({
  slug: slugSchema,
  name: z.string().trim().min(2).max(160),
  category: serviceCategorySchema,
  shortPitch: z.string().trim().min(5).max(400),
  description: z.string().trim().min(10).max(10000),
  deliverables: z.array(z.string().trim().min(1)).default([]),
  techStack: z.array(z.string().trim().min(1)).default([]),
  icon: z.string().trim().max(60).optional().default("rocket"),
  basePriceUsd: z.number().int().nonnegative().default(0),
  isFeatured: z.boolean().optional().default(false),
  sortOrder: z.number().int().optional().default(0),
  status: publishStatusSchema.optional().default("PUBLISHED"),
  seoTitle: z.string().trim().max(180).nullable().optional(),
  seoDescription: z.string().trim().max(320).nullable().optional(),
});

export const caseStudyCreateSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(3).max(200),
  clientName: z.string().trim().min(2).max(160),
  summary: z.string().trim().min(5).max(500),
  challenge: z.string().trim().min(5).max(10000),
  solution: z.string().trim().min(5).max(10000),
  headlineMetric: z.string().trim().min(2).max(120),
  results: z.array(z.object({ label: z.string(), value: z.string() })).optional().default([]),
  serviceSlugs: z.array(z.string()).default([]),
  coverUrl: z.string().trim().max(500).nullable().optional(),
  isFeatured: z.boolean().optional().default(false),
  status: publishStatusSchema.optional().default("DRAFT"),
});

export const postCreateSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(3).max(220),
  excerpt: z.string().trim().min(5).max(500),
  content: z.string().trim().min(10).max(50000),
  category: z.string().trim().min(2).max(80),
  tags: z.array(z.string().trim().min(1)).default([]),
  authorName: z.string().trim().min(2).max(120),
  coverUrl: z.string().trim().max(500).nullable().optional(),
  status: publishStatusSchema.optional().default("DRAFT"),
  publishedAt: z.string().datetime().nullable().optional(),
});

export const testimonialCreateSchema = z.object({
  clientName: z.string().trim().min(2).max(120),
  role: z.string().trim().min(2).max(120),
  company: z.string().trim().min(2).max(120),
  serviceSlug: z.string().trim().max(120).nullable().optional(),
  rating: z.number().int().min(1).max(5).default(5),
  quote: z.string().trim().min(5).max(2000),
  avatarUrl: z.string().trim().max(500).nullable().optional(),
  videoUrl: z.string().trim().max(500).nullable().optional(),
  status: publishStatusSchema.optional().default("DRAFT"),
});

export const faqCreateSchema = z.object({
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(5).max(5000),
  category: z.string().trim().max(80).optional().default("general"),
  sortOrder: z.number().int().optional().default(0),
  status: publishStatusSchema.optional().default("PUBLISHED"),
});

export const teamCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  role: z.string().trim().min(2).max(120),
  bio: z.string().trim().max(2000).nullable().optional(),
  photoUrl: z.string().trim().max(500).nullable().optional(),
  linkedinUrl: z.string().trim().max(500).nullable().optional(),
  sortOrder: z.number().int().optional().default(0),
  status: publishStatusSchema.optional().default("DRAFT"),
});

export const clientLogoCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  logoUrl: z.string().trim().min(1).max(500),
  website: z.string().trim().max(500).nullable().optional(),
  sortOrder: z.number().int().optional().default(0),
  status: publishStatusSchema.optional().default("DRAFT"),
});

export const careerCreateSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(3).max(160),
  location: z.string().trim().min(2).max(120),
  type: z.string().trim().min(2).max(60),
  description: z.string().trim().min(10).max(20000),
  status: publishStatusSchema.optional().default("DRAFT"),
});

export const heroSlideCreateSchema = z.object({
  eyebrow: z.string().trim().min(2).max(120),
  headline: z.string().trim().min(5).max(220),
  subline: z.string().trim().min(5).max(400),
  ctaLabel: z.string().trim().min(2).max(60),
  ctaHref: z.string().trim().min(1).max(240),
  scene: sceneSchema.optional().default("rocket"),
  sortOrder: z.number().int().optional().default(0),
  status: publishStatusSchema.optional().default("PUBLISHED"),
});

export const pageCreateSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(2).max(160),
  content: z.string().trim().min(5).max(50000),
  status: publishStatusSchema.optional().default("PUBLISHED"),
});

export const monitorCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  url: z.string().trim().url().max(400),
  isActive: z.boolean().optional().default(true),
});
