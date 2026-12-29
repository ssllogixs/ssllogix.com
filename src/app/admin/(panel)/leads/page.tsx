"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, Search, Trash2, Eye, X } from "lucide-react";
import { toast } from "sonner";
import { formatDateTime } from "@/lib/utils";

interface LeadRow {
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
  createdAt: string;
}

const LEAD_STATUSES = ["NEW", "CONTACTED", "PROPOSAL_SENT", "WON", "LOST", "SPAM"];
const LEAD_TYPES = ["CONTACT", "QUOTE", "FYP", "AUDIT", "CAREER"];

export default function AdminLeadsPage() {
  const [items, setItems] = useState<LeadRow[]>([]);
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeLead, setActiveLead] = useState<LeadRow | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (type) params.set("type", type);
    if (status) params.set("status", status);
    const res = await fetch(`/api/admin/leads?${params.toString()}`);
    const json = await res.json();
    if (json.ok) setItems(json.data.items);
    setLoading(false);
  }, [q, type, status]);

  useEffect(() => {
    void load();
  }, [load]);

  const updateLead = async (id: string, patch: { status?: string; adminNote?: string }) => {
    const res = await fetch(`/api/admin/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const json = await res.json();
    if (json.ok) {
      toast.success("Lead updated");
      await load();
      if (activeLead?.id === id) setActiveLead(json.data);
    } else {
      toast.error(json.error?.message || "Update failed");
    }
  };

  const deleteLead = async (id: string) => {
    if (!window.confirm("Delete this lead permanently?")) return;
    const res = await fetch(`/api/admin/leads/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (json.ok) {
      toast.success("Lead deleted");
      if (activeLead?.id === id) setActiveLead(null);
      await load();
    }
  };

  const bulkStatus = async (newStatus: string) => {
    if (!selectedIds.length) return;
    const res = await fetch("/api/admin/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selectedIds, status: newStatus }),
    });
    const json = await res.json();
    if (json.ok) {
      toast.success(`Updated ${json.data.updated} lead(s)`);
      setSelectedIds([]);
      await load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Leads &amp; Inquiries</h1>
          <p className="text-xs text-white/60">Contact, Quote, FYP, Website Audit &amp; Career submissions.</p>
        </div>
        <a href="/api/admin/leads/export" className="btn-electric px-4 py-2 text-xs">
          <Download className="h-3.5 w-3.5" />
          <span>Export CSV</span>
        </a>
      </div>

      {/* Filters & Bulk */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-[#0B1A42]/80 p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-white/40" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, email, company..."
            className="w-full rounded-xl border border-white/15 bg-[#050D26] py-2 pl-9 pr-3 text-xs text-white focus:border-[#00D4FF] focus:outline-none"
          />
        </div>
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="rounded-xl border border-white/15 bg-[#050D26] px-3 py-2 text-xs text-white"
        >
          <option value="">All Types</option>
          {LEAD_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-white/15 bg-[#050D26] px-3 py-2 text-xs text-white"
        >
          <option value="">All Statuses</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#00D4FF]">{selectedIds.length} selected:</span>
            <select
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) void bulkStatus(e.target.value);
                e.target.value = "";
              }}
              className="rounded-xl border border-[#00D4FF]/40 bg-[#0033A8]/50 px-3 py-1.5 text-xs text-white"
            >
              <option value="">Bulk Status...</option>
              {LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-x-auto rounded-2xl border border-white/10 bg-[#0B1A42]/80 md:block">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/10 text-[11px] uppercase tracking-wider text-white/50">
            <tr>
              <th className="p-3.5 w-8">
                <input
                  type="checkbox"
                  checked={items.length > 0 && selectedIds.length === items.length}
                  onChange={(e) =>
                    setSelectedIds(e.target.checked ? items.map((i) => i.id) : [])
                  }
                />
              </th>
              <th className="p-3.5">Lead</th>
              <th className="p-3.5">Type</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Created</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {loading ? (
              <tr><td colSpan={6} className="p-6 text-center text-white/50">Loading...</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={6} className="p-6 text-center text-white/50">No leads found.</td></tr>
            ) : (
              items.map((l) => (
                <tr key={l.id} className="hover:bg-white/5">
                  <td className="p-3.5">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(l.id)}
                      onChange={(e) =>
                        setSelectedIds((prev) =>
                          e.target.checked ? [...prev, l.id] : prev.filter((x) => x !== l.id)
                        )
                      }
                    />
                  </td>
                  <td className="p-3.5">
                    <p className="font-semibold text-white">{l.fullName}</p>
                    <p className="text-white/55">{l.email}</p>
                  </td>
                  <td className="p-3.5">
                    <span className="rounded-full bg-[#006BFF]/20 px-2.5 py-0.5 font-semibold text-[#00D4FF]">
                      {l.type}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <select
                      value={l.status}
                      onChange={(e) => void updateLead(l.id, { status: e.target.value })}
                      className="rounded-lg border border-white/15 bg-[#050D26] px-2 py-1 text-xs text-white"
                    >
                      {LEAD_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3.5 text-white/60">{formatDateTime(l.createdAt)}</td>
                  <td className="p-3.5 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveLead(l);
                          setNoteDraft(l.adminNote || "");
                        }}
                        className="rounded-lg bg-white/10 p-1.5 text-white hover:bg-[#006BFF]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteLead(l.id)}
                        className="rounded-lg bg-red-500/15 p-1.5 text-red-300 hover:bg-red-500/30"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {items.map((l) => (
          <div key={l.id} className="rounded-2xl border border-white/10 bg-[#0B1A42]/80 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-[#006BFF]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#00D4FF]">
                {l.type}
              </span>
              <span className="text-[11px] text-white/50">{formatDateTime(l.createdAt)}</span>
            </div>
            <p className="font-semibold text-white">{l.fullName}</p>
            <p className="text-xs text-white/60">{l.email}</p>
            <div className="flex items-center justify-between pt-2">
              <select
                value={l.status}
                onChange={(e) => void updateLead(l.id, { status: e.target.value })}
                className="rounded-lg border border-white/15 bg-[#050D26] px-2 py-1 text-xs text-white"
              >
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  setActiveLead(l);
                  setNoteDraft(l.adminNote || "");
                }}
                className="btn-ghost px-3 py-1.5 text-xs"
              >
                Inspect
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Detail Modal */}
      {activeLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-3xl border border-white/15 bg-[#0B1A42] p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold text-[#FFA800]">{activeLead.type}</span>
                <h2 className="font-display text-2xl font-bold text-white">{activeLead.fullName}</h2>
                <p className="text-xs text-white/60">
                  {activeLead.email} {activeLead.phone ? `· ${activeLead.phone}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveLead(null)}
                className="rounded-full bg-white/10 p-2 text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {activeLead.message && (
              <div className="rounded-xl bg-[#050D26] p-4 text-sm text-white/85 whitespace-pre-wrap">
                {activeLead.message}
              </div>
            )}

            {Object.keys(activeLead.data || {}).length > 0 && (
              <pre className="overflow-x-auto rounded-xl bg-[#050D26] p-4 text-xs text-[#00D4FF]">
                {JSON.stringify(activeLead.data, null, 2)}
              </pre>
            )}

            <div className="space-y-2">
              <label className="text-xs font-semibold text-white/75">Internal Admin Note</label>
              <textarea
                rows={3}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#050D26] p-3 text-sm text-white"
              />
              <button
                type="button"
                onClick={() => void updateLead(activeLead.id, { adminNote: noteDraft })}
                className="btn-luxury px-5 py-2 text-xs"
              >
                Save Note
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
