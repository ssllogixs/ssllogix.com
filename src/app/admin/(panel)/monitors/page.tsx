"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Plus, Trash2, Activity } from "lucide-react";
import { toast } from "sonner";
import { formatDateTime } from "@/lib/utils";

interface MonitorRow {
  id: string;
  name: string;
  url: string;
  isActive: boolean;
  logs: Array<{ id: string; isHealthy: boolean; statusCode: number; latencyMs: number; checkedAt: string }>;
}

export default function AdminMonitorsPage() {
  const [monitors, setMonitors] = useState<MonitorRow[]>([]);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/monitors");
    const json = await res.json();
    if (json.ok) setMonitors(json.data.items);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const addMonitor = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/monitors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, url, isActive: true }),
    });
    const json = await res.json();
    if (json.ok) {
      toast.success("Monitor added");
      setName("");
      setUrl("");
      await load();
    } else {
      toast.error(json.error?.message || "Invalid URL");
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this monitor?")) return;
    await fetch(`/api/admin/monitors/${id}`, { method: "DELETE" });
    toast.success("Monitor removed");
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Uptime Monitors</h1>
        <p className="text-xs text-white/60">
          Monitored via <code className="text-[#00D4FF]">GET /api/cron/uptime</code> with SSRF IP protection.
        </p>
      </div>

      <form onSubmit={addMonitor} className="flex flex-wrap gap-3 rounded-2xl border border-white/10 bg-[#0B1A42]/80 p-5">
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Client / Service Name"
          className="flex-1 min-w-[180px] rounded-xl border border-white/15 bg-[#050D26] px-4 py-2.5 text-xs text-white"
        />
        <input
          type="url"
          required
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://client-site.com"
          className="flex-1 min-w-[240px] rounded-xl border border-white/15 bg-[#050D26] px-4 py-2.5 text-xs text-white"
        />
        <button type="submit" className="btn-luxury px-5 py-2.5 text-xs">
          <Plus className="h-4 w-4" />
          <span>Add Monitor</span>
        </button>
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        {monitors.map((m) => {
          const latest = m.logs?.[0];
          return (
            <div key={m.id} className="rounded-2xl border border-white/10 bg-[#0B1A42]/80 p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="flex items-center gap-2 font-display text-base font-bold text-white">
                    <Activity className="h-4 w-4 text-[#00D4FF]" />
                    <span>{m.name}</span>
                  </h2>
                  <p className="text-xs text-white/55 break-all">{m.url}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void remove(m.id)}
                  className="rounded-lg bg-red-500/15 p-1.5 text-red-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              {latest ? (
                <div className="flex items-center justify-between rounded-xl bg-[#050D26] px-3.5 py-2.5 text-xs">
                  <span className={latest.isHealthy ? "text-emerald-300 font-semibold" : "text-red-300 font-semibold"}>
                    {latest.isHealthy ? `UP (${latest.statusCode})` : `DOWN (${latest.statusCode})`}
                  </span>
                  <span className="text-[#00D4FF]">{latest.latencyMs} ms</span>
                  <span className="text-white/45">{formatDateTime(latest.checkedAt)}</span>
                </div>
              ) : (
                <p className="text-xs text-white/45">No checks recorded yet.</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
