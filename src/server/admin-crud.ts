import { z } from "zod";
import { db } from "./db";
import {
  serviceCreateSchema,
  caseStudyCreateSchema,
  postCreateSchema,
  testimonialCreateSchema,
  faqCreateSchema,
  teamCreateSchema,
  clientLogoCreateSchema,
  careerCreateSchema,
  heroSlideCreateSchema,
  pageCreateSchema,
  monitorCreateSchema,
} from "@/lib/schemas";
import { assertSafeUrl } from "./safe-fetch";

export type CrudResourceKey =
  | "services"
  | "case-studies"
  | "posts"
  | "testimonials"
  | "faqs"
  | "team"
  | "clients"
  | "careers"
  | "hero-slides"
  | "pages"
  | "monitors";

interface ResourceConfig {
  entityName: string;
  createSchema: z.ZodObject<z.ZodRawShape>;
  searchFields: string[];
  hasStatus: boolean;
  hasSortOrder: boolean;
  defaultOrderBy: Array<Record<string, "asc" | "desc">>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  delegate: () => any;
  includeOnGet?: Record<string, unknown>;
  beforeSave?: (data: Record<string, unknown>) => Promise<Record<string, unknown>>;
}

export const CRUD_RESOURCES: Record<CrudResourceKey, ResourceConfig> = {
  services: {
    entityName: "Service",
    createSchema: serviceCreateSchema,
    searchFields: ["name", "slug", "shortPitch"],
    hasStatus: true,
    hasSortOrder: true,
    defaultOrderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    delegate: () => db.service,
  },
  "case-studies": {
    entityName: "CaseStudy",
    createSchema: caseStudyCreateSchema,
    searchFields: ["title", "slug", "clientName"],
    hasStatus: true,
    hasSortOrder: false,
    defaultOrderBy: [{ createdAt: "desc" }],
    delegate: () => db.caseStudy,
  },
  posts: {
    entityName: "BlogPost",
    createSchema: postCreateSchema,
    searchFields: ["title", "slug", "category", "authorName"],
    hasStatus: true,
    hasSortOrder: false,
    defaultOrderBy: [{ createdAt: "desc" }],
    delegate: () => db.blogPost,
    beforeSave: async (data) => {
      if (data.status === "PUBLISHED" && !data.publishedAt) {
        return { ...data, publishedAt: new Date() };
      }
      return data;
    },
  },
  testimonials: {
    entityName: "Testimonial",
    createSchema: testimonialCreateSchema,
    searchFields: ["clientName", "company", "quote"],
    hasStatus: true,
    hasSortOrder: false,
    defaultOrderBy: [{ createdAt: "desc" }],
    delegate: () => db.testimonial,
  },
  faqs: {
    entityName: "Faq",
    createSchema: faqCreateSchema,
    searchFields: ["question", "answer", "category"],
    hasStatus: true,
    hasSortOrder: true,
    defaultOrderBy: [{ sortOrder: "asc" }],
    delegate: () => db.faq,
  },
  team: {
    entityName: "TeamMember",
    createSchema: teamCreateSchema,
    searchFields: ["name", "role"],
    hasStatus: true,
    hasSortOrder: true,
    defaultOrderBy: [{ sortOrder: "asc" }],
    delegate: () => db.teamMember,
  },
  clients: {
    entityName: "ClientLogo",
    createSchema: clientLogoCreateSchema,
    searchFields: ["name", "website"],
    hasStatus: true,
    hasSortOrder: true,
    defaultOrderBy: [{ sortOrder: "asc" }],
    delegate: () => db.clientLogo,
  },
  careers: {
    entityName: "Career",
    createSchema: careerCreateSchema,
    searchFields: ["title", "slug", "location"],
    hasStatus: true,
    hasSortOrder: false,
    defaultOrderBy: [{ createdAt: "desc" }],
    delegate: () => db.career,
  },
  "hero-slides": {
    entityName: "HeroSlide",
    createSchema: heroSlideCreateSchema,
    searchFields: ["eyebrow", "headline", "scene"],
    hasStatus: true,
    hasSortOrder: true,
    defaultOrderBy: [{ sortOrder: "asc" }],
    delegate: () => db.heroSlide,
  },
  pages: {
    entityName: "Page",
    createSchema: pageCreateSchema,
    searchFields: ["slug", "title"],
    hasStatus: true,
    hasSortOrder: false,
    defaultOrderBy: [{ updatedAt: "desc" }],
    delegate: () => db.page,
  },
  monitors: {
    entityName: "Monitor",
    createSchema: monitorCreateSchema,
    searchFields: ["name", "url"],
    hasStatus: false,
    hasSortOrder: false,
    defaultOrderBy: [{ createdAt: "desc" }],
    delegate: () => db.monitor,
    includeOnGet: { logs: { orderBy: { checkedAt: "desc" }, take: 20 } },
    beforeSave: async (data) => {
      if (typeof data.url === "string") {
        await assertSafeUrl(data.url);
      }
      return data;
    },
  },
};

export function getCrudResource(resource: string): ResourceConfig | null {
  if (resource in CRUD_RESOURCES) {
    return CRUD_RESOURCES[resource as CrudResourceKey];
  }
  return null;
}
