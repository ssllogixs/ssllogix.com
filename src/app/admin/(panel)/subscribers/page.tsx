"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { formatDateTime } from "@/lib/utils";

interface SubscriberRow {
  id: string;
  email: string;
  unsubscribedAt: string | null;
  createdAt: string;
}

export default function AdminSubscribersPage() {
  const [items, setItems] = useState<SubscriberRow[]>([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    const params = q ? `?q=${encodeURIComponent(q)}` : "";
    fetch(`/api/admin/subscribers${params}`)
      .then((r) => r.json())
      .then((json) => {
        if (json.ok) setItems(json.data.items);
      });
  }, [q]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Newsletter Subscribers</h1>
          <p className="text-xs text-white/60">Manage active and unsubscribed mailing contacts.</p>
        </div>
        <a href="/api/admin/subscribers/export" className="btn-electric px-4 py-2 text-xs">
          <Download className="h-3.5 w-3.5" />
          <span>Export CSV</span>
        </a>
      </div>

      <input
        type="text"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Filter by email..."
        className="w-full max-w-sm rounded-xl border border-white/15 bg-[#0B1A42] px-4 py-2.5 text-xs text-white focus:border-[#00D4FF] focus:outline-none"
      />

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B1A42]/80">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/10 text-[11px] uppercase tracking-wider text-white/50">
            <tr>
              <th className="p-3.5">Email</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {items.map((s) => (
              <tr key={s.id}>
                <td className="p-3.5 font-medium text-white">{s.email}</td>
                <td className="p-3.5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      s.unsubscribedAt
                        ? "bg-white/10 text-white/55"
                        : "bg-emerald-500/20 text-emerald-300"
                    }`}
                  >
                    {s.unsubscribedAt ? "UNSUBSCRIBED" : "ACTIVE"}
                  </span>
                </td>
                <td className="p-3.5 text-white/60">{formatDateTime(s.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
