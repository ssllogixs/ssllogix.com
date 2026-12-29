"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Send, Lock, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { formatDateTime } from "@/lib/utils";
import { LuxuryCard } from "@/components/ui/LuxuryCard";

interface TicketData {
  id: string;
  code: string;
  name: string;
  email: string;
  subject: string;
  status: string;
  priority: string;
  createdAt: string;
  messages: Array<{
    id: string;
    sender: "VISITOR" | "ADMIN" | "ASSISTANT";
    body: string;
    createdAt: string;
  }>;
}

export function TicketDetailClient({
  code,
  initialToken,
}: {
  code: string;
  initialToken?: string;
}) {
  const [token, setToken] = useState(initialToken || "");
  const [ticket, setTicket] = useState<TicketData | null>(null);
  const [loading, setLoading] = useState(Boolean(initialToken));
  const [error, setError] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);

  const loadTicket = useCallback(
    async (tok: string) => {
      if (!tok.trim()) return;
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/tickets/${encodeURIComponent(code)}`, {
          headers: { "X-Ticket-Token": tok.trim() },
        });
        const json = await res.json();
        if (!json.ok) {
          setError(json.error?.message || "Invalid ticket link");
          setTicket(null);
        } else {
          setTicket(json.data);
        }
      } catch {
        setError("Could not reach support server");
      } finally {
        setLoading(false);
      }
    },
    [code]
  );

  useEffect(() => {
    if (initialToken) {
      void loadTicket(initialToken);
    }
  }, [initialToken, loadTicket]);

  const sendReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!reply.trim() || !token.trim()) return;
    setSending(true);
    try {
      const res = await fetch(`/api/tickets/${encodeURIComponent(code)}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Ticket-Token": token.trim(),
        },
        body: JSON.stringify({ body: reply.trim() }),
      });
      const json = await res.json();
      if (!json.ok) {
        toast.error(json.error?.message || "Could not send reply");
      } else {
        setReply("");
        toast.success("Reply added to ticket");
        await loadTicket(token);
      }
    } catch {
      toast.error("Network error");
    } finally {
      setSending(false);
    }
  };

  if (!ticket) {
    return (
      <LuxuryCard tilt={false} className="mx-auto max-w-xl space-y-4 p-8">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#00D4FF]">
          <Lock className="h-4 w-4" />
          <span>Private Ticket Verification</span>
        </div>
        <h2 className="font-display text-2xl font-bold text-white">Ticket {code}</h2>
        {error && <p className="rounded-xl bg-red-500/15 p-3 text-sm text-red-300">{error}</p>}
        <p className="text-sm text-[#F4F7FC]/75">
          Enter the secret access token from your ticket link to view messages and post updates.
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Secret ticket token..."
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-[#00D4FF] focus:outline-none"
          />
          <button
            type="button"
            disabled={loading || !token.trim()}
            onClick={() => void loadTicket(token)}
            className="btn-luxury shrink-0 px-5 py-2.5 text-sm"
          >
            {loading ? "..." : "Unlock"}
          </button>
        </div>
      </LuxuryCard>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <LuxuryCard tilt={false} className="flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-display text-sm font-bold text-[#00D4FF]">{ticket.code}</span>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#FFA800]">
              {ticket.status}
            </span>
            <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-[11px] text-white/60">
              {ticket.priority}
            </span>
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold text-white">{ticket.subject}</h1>
          <p className="text-xs text-white/55">
            Opened by {ticket.name} ({ticket.email}) on {formatDateTime(ticket.createdAt)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadTicket(token)}
          className="btn-ghost px-3.5 py-2 text-xs"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
      </LuxuryCard>

      <div className="space-y-4">
        {ticket.messages.map((m) => (
          <div
            key={m.id}
            className={
              m.sender === "ADMIN"
                ? "rounded-2xl border border-[#00D4FF]/35 bg-[#0033A8]/25 p-5"
                : "rounded-2xl border border-white/10 bg-[#0B1A42]/70 p-5"
            }
          >
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-bold uppercase tracking-wider text-[#00D4FF]">
                {m.sender === "ADMIN" ? "SSL Logics Support" : ticket.name}
              </span>
              <span className="text-white/45">{formatDateTime(m.createdAt)}</span>
            </div>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#F4F7FC]/90">
              {m.body}
            </p>
          </div>
        ))}
      </div>

      <LuxuryCard tilt={false} className="p-6">
        <form onSubmit={sendReply} className="space-y-3">
          <textarea
            rows={3}
            required
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            placeholder="Add a follow-up message or additional details..."
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#00D4FF] focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending || !reply.trim()}
            className="btn-luxury px-6 py-2.5 text-sm disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            <span>{sending ? "Sending..." : "Post Reply"}</span>
          </button>
        </form>
      </LuxuryCard>
    </div>
  );
}
