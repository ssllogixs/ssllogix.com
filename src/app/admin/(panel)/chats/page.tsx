"use client";

import { useEffect, useState } from "react";
import { formatDateTime } from "@/lib/utils";

interface ChatSummary {
  id: string;
  visitorId: string;
  leadEmail: string | null;
  createdAt: string;
  _count: { messages: number };
}

interface ChatDetail extends ChatSummary {
  messages: Array<{ id: string; sender: string; content: string; createdAt: string }>;
}

export default function AdminChatsPage() {
  const [sessions, setSessions] = useState<ChatSummary[]>([]);
  const [active, setActive] = useState<ChatDetail | null>(null);

  useEffect(() => {
    fetch("/api/admin/chats")
      .then((r) => r.json())
      .then((json) => {
        if (json.ok) setSessions(json.data.items);
      });
  }, []);

  const openChat = async (id: string) => {
    const res = await fetch(`/api/admin/chats/${id}`);
    const json = await res.json();
    if (json.ok) setActive(json.data);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">AI Concierge Transcripts</h1>
        <p className="text-xs text-white/60">Inspect visitor conversations handled by the grounded Gemini assistant.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-4">
          {sessions.length === 0 ? (
            <p className="rounded-2xl border border-white/10 bg-[#0B1A42]/80 p-6 text-xs text-white/55">
              No AI chat sessions recorded yet.
            </p>
          ) : (
            sessions.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => void openChat(s.id)}
                className={`w-full rounded-2xl border p-4 text-left ${
                  active?.id === s.id
                    ? "border-[#00D4FF] bg-[#006BFF]/20"
                    : "border-white/10 bg-[#0B1A42]/80"
                }`}
              >
                <p className="truncate font-mono text-xs text-[#00D4FF]">{s.visitorId}</p>
                <p className="mt-1 text-xs text-white/70">
                  {s._count.messages} message(s) · {formatDateTime(s.createdAt)}
                </p>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-8">
          {!active ? (
            <div className="rounded-2xl border border-white/10 bg-[#0B1A42]/60 p-10 text-center text-sm text-white/50">
              Select a chat session to inspect its full transcript.
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-[#0B1A42]/85 p-6 space-y-3">
              <p className="border-b border-white/10 pb-3 font-mono text-xs text-[#00D4FF]">
                Session {active.id} · Visitor {active.visitorId}
              </p>
              {active.messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-xl p-3.5 text-sm ${
                    m.sender === "VISITOR"
                      ? "bg-[#050D26] text-white"
                      : "border border-[#00D4FF]/25 bg-[#0033A8]/30 text-[#F4F7FC]/90"
                  }`}
                >
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#FFA800]">
                    {m.sender} · {formatDateTime(m.createdAt)}
                  </p>
                  <p className="whitespace-pre-wrap">{m.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
