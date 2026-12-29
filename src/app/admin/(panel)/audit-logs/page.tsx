"use client";

import { useEffect, useState } from "react";
import { formatDateTime } from "@/lib/utils";

interface AuditRow {
  id: string;
  action: string;
  entity: string;
  entityId: string | null;
  ipHash: string | null;
  createdAt: string;
}

export default function AdminAuditLogsPage() {
  const [items, setItems] = useState<AuditRow[]>([]);

  useEffect(() => {
    fetch("/api/admin/audit-logs?limit=100")
      .then((r) => r.json())
      .then((json) => {
        if (json.ok) setItems(json.data.items);
      });
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Security &amp; Audit Logs</h1>
        <p className="text-xs text-white/60">Immutable record of admin authentication, setting updates, and CMS mutations.</p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0B1A42]/80">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/10 text-[11px] uppercase tracking-wider text-white/50">
            <tr>
              <th className="p-3.5">Action</th>
              <th className="p-3.5">Entity</th>
              <th className="p-3.5">Entity ID</th>
              <th className="p-3.5">IP Hash</th>
              <th className="p-3.5">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {items.map((a) => (
              <tr key={a.id}>
                <td className="p-3.5 font-semibold text-[#00D4FF]">{a.action}</td>
                <td className="p-3.5 text-white">{a.entity}</td>
                <td className="p-3.5 font-mono text-white/65">{a.entityId || "—"}</td>
                <td className="p-3.5 font-mono text-white/45">{a.ipHash?.slice(0, 12) || "—"}</td>
                <td className="p-3.5 text-white/60">{formatDateTime(a.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
