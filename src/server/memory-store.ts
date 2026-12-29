import crypto from "crypto";
import {
  FALLBACK_SERVICES,
  FALLBACK_HERO_SLIDES,
  FALLBACK_CASE_STUDIES,
  FALLBACK_POSTS,
  FALLBACK_TESTIMONIALS,
  FALLBACK_CLIENT_LOGOS,
  FALLBACK_TEAM,
  FALLBACK_CAREERS,
  FALLBACK_FAQS,
  FALLBACK_PAGES,
} from "./catalog";
import { FALLBACK_SETTINGS } from "./site-data";

export interface DevLead {
  id: string;
  type: string;
  status: string;
  fullName: string;
  email: string;
  phone: string | null;
  company: string | null;
  message: string | null;
  data: Record<string, unknown>;
  fileKey: string | null;
  adminNote: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface DevTicket {
  id: string;
  code: string;
  accessHash: string;
  name: string;
  email: string;
  subject: string;
  status: string;
  priority: string;
  messages: Array<{ id: string; ticketId: string; sender: string; body: string; createdAt: Date }>;
  createdAt: Date;
  updatedAt: Date;
}

export interface DevSubscriber {
  id: string;
  email: string;
  unsubToken: string;
  unsubscribedAt: Date | null;
  createdAt: Date;
}

export interface DevChatSession {
  id: string;
  visitorId: string;
  leadEmail: string | null;
  messages: Array<{ id: string; sessionId: string; sender: string; content: string; createdAt: Date }>;
  createdAt: Date;
}

export interface DevMedia {
  id: string;
  key: string;
  url: string;
  mime: string;
  size: number;
  alt: string | null;
  createdAt: Date;
}

export interface DevMonitor {
  id: string;
  name: string;
  url: string;
  isActive: boolean;
  logs: Array<{ id: string; monitorId: string; isHealthy: boolean; statusCode: number; latencyMs: number; checkedAt: Date }>;
  createdAt: Date;
}

export interface DevAuditLog {
  id: string;
  action: string;
  entity: string;
  entityId: string | null;
  ipHash: string | null;
  createdAt: Date;
}

interface MemoryDb {
  admin: {
    id: number;
    plainPassword: string;
    sessionVersion: number;
    lastLoginAt: Date | null;
  };
  leads: DevLead[];
  tickets: DevTicket[];
  subscribers: DevSubscriber[];
  chats: DevChatSession[];
  media: DevMedia[];
  monitors: DevMonitor[];
  auditLogs: DevAuditLog[];
  settings: Record<string, unknown>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  cms: Record<string, any[]>;
}

const g = globalThis as unknown as { __sslMemoryDb?: MemoryDb };

export function getMemoryDb(): MemoryDb {
  if (!g.__sslMemoryDb) {
    const now = new Date();
    g.__sslMemoryDb = {
      admin: {
        id: 1,
        plainPassword: process.env.ADMIN_PASSWORD || "SSLLogics!Admin2026#",
        sessionVersion: 1,
        lastLoginAt: null,
      },
      leads: [
        {
          id: "lead-demo-1",
          type: "QUOTE",
          status: "NEW",
          fullName: "Demo Enterprise Inquiry",
          email: "founder@example.com",
          phone: "+1 555 019 9000",
          company: "Northstar Labs",
          message: "Looking to scope a custom ERP + AI Concierge deployment.",
          data: { serviceSlugs: ["erp-management-system", "ai-chatbot"], tier: "growth", timeline: "standard" },
          fileKey: null,
          adminNote: "Demo entry shown while PostgreSQL is offline.",
          createdAt: now,
          updatedAt: now,
        },
      ],
      tickets: [],
      subscribers: [
        {
          id: "sub-demo-1",
          email: "test-subscriber@ssllogics.dev",
          unsubToken: "dev-unsub-token-2026",
          unsubscribedAt: null,
          createdAt: now,
        },
      ],
      chats: [],
      media: [],
      monitors: [
        {
          id: "mon-demo-1",
          name: "SSL Logics Flagship",
          url: "https://ssllogics.com",
          isActive: true,
          logs: [
            {
              id: "log-demo-1",
              monitorId: "mon-demo-1",
              isHealthy: true,
              statusCode: 200,
              latencyMs: 142,
              checkedAt: now,
            },
          ],
          createdAt: now,
        },
      ],
      auditLogs: [
        {
          id: "audit-demo-1",
          action: "SYSTEM_BOOT",
          entity: "Platform",
          entityId: "local-dev",
          ipHash: "local",
          createdAt: now,
        },
      ],
      settings: structuredClone(FALLBACK_SETTINGS) as unknown as Record<string, unknown>,
      cms: {
        services: structuredClone(FALLBACK_SERVICES),
        "hero-slides": structuredClone(FALLBACK_HERO_SLIDES),
        "case-studies": structuredClone(FALLBACK_CASE_STUDIES),
        posts: structuredClone(FALLBACK_POSTS),
        testimonials: structuredClone(FALLBACK_TESTIMONIALS),
        clients: structuredClone(FALLBACK_CLIENT_LOGOS),
        team: structuredClone(FALLBACK_TEAM),
        careers: structuredClone(FALLBACK_CAREERS),
        faqs: structuredClone(FALLBACK_FAQS),
        pages: Object.values(structuredClone(FALLBACK_PAGES)),
      },
    };
  }
  return g.__sslMemoryDb;
}

export function newMemId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(6).toString("hex")}`;
}
