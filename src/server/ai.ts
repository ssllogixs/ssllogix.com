import { streamText } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { db } from "./db";

export async function buildGroundedSystemPrompt(): Promise<string> {
  const [services, faqs, contactSetting] = await Promise.all([
    db.service.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { sortOrder: "asc" },
      select: { slug: true, name: true, category: true, shortPitch: true, basePriceUsd: true },
    }),
    db.faq.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { sortOrder: "asc" },
      select: { question: true, answer: true },
    }),
    db.setting.findUnique({ where: { key: "contact" } }),
  ]);

  const serviceLines = services
    .map(
      (s) =>
        `- ${s.name} (/services/${s.slug}, starting ~$${s.basePriceUsd} USD): ${s.shortPitch}`
    )
    .join("\n");

  const faqLines = faqs
    .map((f) => `Q: ${f.question}\nA: ${f.answer}`)
    .join("\n\n");

  const contact = (contactSetting?.value ?? {}) as Record<string, unknown>;

  return `You are the SSL Logics AI Concierge — a helpful, crisp, luxury-grade technical advisor for SSL Logics.
Rules:
1. Answer ONLY using the verified SSL Logics services, pricing guidance, and FAQs provided below.
2. Never invent unverified statistics, client names, or guarantees.
3. Keep replies concise (2–4 short sentences or crisp bullets) and guide visitors to relevant pages: /services, /pricing (Quote Estimator), /free-audit (Free Website Audit), /fyp-assistance, /support (Support Tickets), or /contact.
4. For exact custom quotes, encourage them to use /pricing or email ${String(contact.salesEmail || "sales@ssllogics.com")}.

Published Services:
${serviceLines}

Published FAQs:
${faqLines}`;
}

export async function createGroundedChatStream(params: {
  history: Array<{ role: "user" | "assistant"; content: string }>;
  onFinish?: (text: string) => Promise<void> | void;
}) {
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!apiKey) {
    throw new Error("AI_NOT_CONFIGURED");
  }

  const google = createGoogleGenerativeAI({ apiKey });
  const modelId = process.env.AI_MODEL || "gemini-2.5-flash";
  const system = await buildGroundedSystemPrompt();

  return streamText({
    model: google(modelId),
    system,
    messages: params.history,
    maxOutputTokens: 500,
    temperature: 0.4,
    onFinish: async ({ text }) => {
      if (params.onFinish) {
        await params.onFinish(text);
      }
    },
  });
}
