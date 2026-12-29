"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { formatDateTime } from "@/lib/utils";

interface TicketListRow {
  id: string;
  code: string;
  name: string;
  email: string;
  subject: string;
  status: string;
  priority: string;
  updatedAt: string;
  _count: { messages: number };
}

interface TicketDetail extends TicketListRow {
  messages: Array<{ id: string; sender: string; body: string; createdAt: string }>;
}

const STATUSES = ["OPEN", "IN_PROGRESS", "WAITING_CLIENT", "RESOLVED"];
const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"];

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState<TicketListRow[]>([]);
  const [active, setActive] = useState<TicketDetail | null>(null);
  const [reply, setReply] = useState("");

  const loadList = useCallback(async () => {
    const res = await fetch("/api/admin/tickets");
    const json = await res.json();
    if (json.ok) setTickets(json.data.items);
  }, []);

  const loadDetail = async (id: string) => {
    const res = await fetch(`/api/admin/tickets/${id}`);
    const json = await res.json();
    if (json.ok) setActive(json.data);
  };

  useEffect(() => {
    void loadList();
  }, [loadList]);

  const patchTicket = async (id: string, patch: { status?: string; priority?: string }) => {
    const res = await fetch(`/api/admin/tickets/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const json = await res.json();
    if (json.ok) {
      toast.success("Ticket updated");
      await loadList();
      await loadDetail(id);
    }
  };

  const sendReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!active || !reply.trim()) return;
    const res = await fetch(`/api/admin/tickets/${active.id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: reply.trim() }),
    });
    const json = await res.json();
    if (json.ok) {
      setReply("");
      toast.success("Reply sent to visitor");
      await loadDetail(active.id);
      await loadList();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Support Tickets</h1>
        <p className="text-xs text-white/60">Triage public secret-link tickets and reply directly.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-5">
          {tickets.length === 0 ? (
            <p className="rounded-2xl border border-white/10 bg-[#0B1A42]/80 p-6 text-xs text-white/55">
              No support tickets yet.
            </p>
          ) : (
            tickets.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => void loadDetail(t.id)}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  active?.id === t.id
                    ? "border-[#00D4FF] bg-[#006BFF]/20"
                    : "border-white/10 bg-[#0B1A42]/80 hover:border-white/25"
                }`}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-[#00D4FF]">{t.code}</span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[#FFA800]">{t.status}</span>
                </div>
                <p className="mt-1 font-semibold text-sm text-white">{t.subject}</p>
                <p className="mt-1 text-xs text-white/55">
                  {t.name} · {t._count.messages} msg(s) · {formatDateTime(t.updatedAt)}
                </p>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-7">
          {!active ? (
            <div className="rounded-2xl border border-white/10 bg-[#0B1A42]/60 p-10 text-center text-sm text-white/50">
              Select a ticket to inspect messages and reply.
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-[#0B1A42]/85 p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <p className="text-xs font-bold text-[#00D4FF]">{active.code}</p>
                  <h2 className="font-display text-xl font-bold text-white">{active.subject}</h2>
                  <p className="text-xs text-white/60">{active.name} ({active.email})</p>
                </div>
                <div className="flex gap-2">
                  <select
                    value={active.status}
                    onChange={(e) => void patchTicket(active.id, { status: e.target.value })}
                    className="rounded-xl border border-white/15 bg-[#050D26] px-3 py-1.5 text-xs text-white"
                  >
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                  <select
                    value={active.priority}
                    onChange={(e) => void patchTicket(active.id, { priority: e.target.value })}
                    className="rounded-xl border border-white/15 bg-[#050D26] px-3 py-1.5 text-xs text-white"
                  >
                    {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
                  </select>
                </div>
              </div>

              <div className="max-h-96 space-y-3 overflow-y-auto pr-1">
                {active.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-xl p-4 text-sm ${
                      m.sender === "ADMIN"
                        ? "border border-[#00D4FF]/30 bg-[#0033A8]/35"
                        : "border border-white/10 bg-[#050D26]/80"
                    }`}
                  >
                    <div className="mb-1 flex justify-between text-[11px] text-white/55">
                      <span className="font-bold text-[#00D4FF]">{m.sender}</span>
                      <span>{formatDateTime(m.createdAt)}</span>
                    </div>
                    <p className="whitespace-pre-wrap text-white/90">{m.body}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={sendReply} className="space-y-3 border-t border-white/10 pt-4">
                <textarea
                  rows={3}
                  required
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Write an engineering support reply..."
                  className="w-full rounded-xl border border-white/15 bg-[#050D26] p-3 text-sm text-white focus:border-[#00D4FF] focus:outline-none"
                />
                <button type="submit" className="btn-luxury px-5 py-2.5 text-xs">
                  <Send className="h-3.5 w-3.5" />
                  <span>Send Admin Reply</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
