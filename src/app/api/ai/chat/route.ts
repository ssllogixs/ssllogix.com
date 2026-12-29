import { db } from "@/server/db";
import { err, zodErr, parseJson } from "@/server/api";
import { chatRequestSchema } from "@/lib/schemas";
import { getClientIp, hashIp, verifySameOrigin } from "@/server/auth";
import { checkRateLimit } from "@/server/ratelimit";
import { createGroundedChatStream } from "@/server/ai";
import { getMemoryDb, newMemId } from "@/server/memory-store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return err("FORBIDDEN_ORIGIN", "Foreign origin rejected", 403);

  try {
    const homeSetting = await db.setting.findUnique({ where: { key: "home" } });
    const homeVal = (homeSetting?.value ?? {}) as Record<string, unknown>;
    if (homeVal.chatbotEnabled === false) {
      return err("CHATBOT_DISABLED", "AI assistant is currently disabled by administrator.", 503);
    }
  } catch {
    // DB offline fallback: chatbot remains enabled
  }

  const ipHash = hashIp(getClientIp(req));
  const [burstRl, dailyRl] = await Promise.all([
    checkRateLimit(`chat:10m:${ipHash}`, 20, 10 * 60 * 1000),
    checkRateLimit(`chat:24h:${ipHash}`, 100, 24 * 60 * 60 * 1000),
  ]);
  if (!burstRl.allowed || !dailyRl.allowed) {
    return err("RATE_LIMITED", "Chat rate limit reached. Please try again later.", 429);
  }

  const body = await parseJson(req);
  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) return zodErr(parsed.error);

  let sessionId = "";
  let history: Array<{ role: "user" | "assistant"; content: string }> = [];
  let useMemory = false;

  try {
    let session = await db.chatSession.findFirst({
      where: { visitorId: parsed.data.visitorId },
      orderBy: { createdAt: "desc" },
      include: { messages: { orderBy: { createdAt: "asc" }, take: 16 } },
    });

    if (!session) {
      session = await db.chatSession.create({
        data: { visitorId: parsed.data.visitorId, leadEmail: parsed.data.leadEmail ?? null },
        include: { messages: true },
      });
    }
    sessionId = session.id;
    await db.chatMessage.create({
      data: { sessionId: session.id, sender: "VISITOR", content: parsed.data.message },
    });
    history = [
      ...session.messages.map((m) => ({
        role: (m.sender === "VISITOR" ? "user" : "assistant") as "user" | "assistant",
        content: m.content,
      })),
      { role: "user", content: parsed.data.message },
    ];
  } catch {
    useMemory = true;
    const mem = getMemoryDb();
    let session = mem.chats.find((c) => c.visitorId === parsed.data.visitorId);
    if (!session) {
      session = {
        id: newMemId("chat"),
        visitorId: parsed.data.visitorId,
        leadEmail: parsed.data.leadEmail ?? null,
        messages: [],
        createdAt: new Date(),
      };
      mem.chats.unshift(session);
    }
    sessionId = session.id;
    session.messages.push({
      id: newMemId("msg"),
      sessionId: session.id,
      sender: "VISITOR",
      content: parsed.data.message,
      createdAt: new Date(),
    });
    history = session.messages.slice(-16).map((m) => ({
      role: (m.sender === "VISITOR" ? "user" : "assistant") as "user" | "assistant",
      content: m.content,
    }));
  }

  const persistAssistant = async (text: string) => {
    if (!text.trim()) return;
    if (useMemory) {
      const s = getMemoryDb().chats.find((c) => c.id === sessionId);
      s?.messages.push({
        id: newMemId("msg"),
        sessionId,
        sender: "ASSISTANT",
        content: text,
        createdAt: new Date(),
      });
    } else {
      await db.chatMessage.create({
        data: { sessionId, sender: "ASSISTANT", content: text },
      });
    }
  };

  try {
    const result = await createGroundedChatStream({
      history,
      onFinish: persistAssistant,
    });
    return result.toTextStreamResponse({ headers: { "X-Chat-Session-Id": sessionId } });
  } catch {
    const fallback =
      "Welcome to SSL Logics! We deliver 20 specialized services across Software & ERP, Applied AI & Data, Digital Growth & SEO, Security/QA, Creative Craft, and FYP Mentorship.\n\n• Estimate your budget live at /pricing\n• Browse all 20 services at /services\n• Run an instant technical site check at /free-audit\n• Book a call or message us at /contact\n\n(Add GOOGLE_GENERATIVE_AI_API_KEY in .env to activate live Gemini responses.)";
    await persistAssistant(fallback);
    return new Response(fallback, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Chat-Session-Id": sessionId,
        "X-AI-Mode": "fallback",
      },
    });
  }
}
