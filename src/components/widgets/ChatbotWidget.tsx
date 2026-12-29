"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Bot, Send, X, Sparkles } from "lucide-react";

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
}

const QUICK_PROMPTS = [
  "What services do you offer?",
  "How does pricing work for a custom ERP?",
  "Tell me about FYP & Thesis mentorship",
];

function getOrCreateVisitorId(): string {
  if (typeof window === "undefined") return "visitor-ssr";
  const key = "ssl-chat-visitor-id";
  let id = window.localStorage.getItem(key);
  if (!id) {
    id = `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(key, id);
  }
  return id;
}

export function ChatbotWidget({ enabled = true }: { enabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      content:
        "Welcome to SSL Logics. Ask me about our 20 software, AI, SEO, or FYP mentorship services—or how to estimate your project.",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  if (!enabled) return null;

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || streaming) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: trimmed }, { role: "assistant", content: "" }]);
    setStreaming(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorId: getOrCreateVisitorId(),
          message: trimmed,
        }),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => null);
        const errMsg = errJson?.error?.message || "Assistant is temporarily unavailable.";
        setMessages((prev) => {
          const next = [...prev];
          next[next.length - 1] = { role: "assistant", content: errMsg };
          return next;
        });
        return;
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          accumulated += decoder.decode(value, { stream: true });
          const snapshot = accumulated;
          setMessages((prev) => {
            const next = [...prev];
            next[next.length - 1] = { role: "assistant", content: snapshot };
            return next;
          });
        }
      } else {
        const plain = await res.text();
        setMessages((prev) => {
          const next = [...prev];
          next[next.length - 1] = { role: "assistant", content: plain };
          return next;
        });
      }
    } catch {
      setMessages((prev) => {
        const next = [...prev];
        next[next.length - 1] = {
          role: "assistant",
          content: "Connection error. Please try again or reach us at /contact.",
        };
        return next;
      });
    } finally {
      setStreaming(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open ? (
        <div className="glass-panel flex h-[min(78vh,540px)] w-[min(92vw,390px)] flex-col overflow-hidden rounded-3xl border border-[#00D4FF]/30">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 bg-[#0B1A42]/90 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#006BFF] to-[#00D4FF] text-[#050D26]">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <p className="font-display text-sm font-bold text-white">SSL Logics Concierge</p>
                <p className="flex items-center gap-1.5 text-[11px] text-[#00D4FF]">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span>Grounded Gemini Assistant</span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
              className="rounded-full bg-white/10 p-1.5 text-white/80 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={
                  m.role === "user"
                    ? "ml-auto max-w-[84%] rounded-2xl rounded-br-sm bg-gradient-to-r from-[#0033A8] to-[#006BFF] px-4 py-2.5 text-white"
                    : "mr-auto max-w-[88%] rounded-2xl rounded-bl-sm border border-white/10 bg-white/5 px-4 py-2.5 text-[#F4F7FC]/90 whitespace-pre-wrap"
                }
              >
                {m.content || (streaming && idx === messages.length - 1 ? "Thinking..." : "")}
              </div>
            ))}

            {messages.length === 1 && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void sendMessage(q)}
                    className="rounded-full border border-[#00D4FF]/25 bg-[#00D4FF]/10 px-3 py-1.5 text-left text-xs text-[#00D4FF] transition hover:bg-[#00D4FF]/20"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="border-t border-white/10 bg-[#050D26]/80 p-3">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about services, pricing, FYP..."
                disabled={streaming}
                className="w-full rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#00D4FF] focus:outline-none"
              />
              <button
                type="submit"
                disabled={streaming || !input.trim()}
                aria-label="Send message"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#FF5A00] to-[#FFA800] text-[#050D26] transition hover:brightness-110 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open SSL Logics AI Concierge"
          className="group flex items-center gap-2.5 rounded-full border border-[#00D4FF]/40 bg-gradient-to-r from-[#0B1A42] via-[#0033A8] to-[#006BFF] px-5 py-3 text-sm font-semibold text-white shadow-[0_14px_40px_-8px_rgba(0,107,255,0.65)] transition hover:scale-[1.03]"
        >
          <Sparkles className="h-4 w-4 text-[#FFA800] transition group-hover:rotate-12" />
          <span>AI Concierge</span>
        </button>
      )}
    </div>
  );
}
