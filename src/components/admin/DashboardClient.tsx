"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  CartesianGrid,
} from "recharts";
import { Inbox, Ticket, Mail, Bot, Activity, Layers, ArrowRight } from "lucide-react";

interface DashboardData {
  kpis: {
    totalLeads: number;
    newLeads: number;
    openTickets: number;
    activeSubscribers: number;
    totalChats: number;
    publishedServices: number;
    publishedPosts: number;
    publishedCases: number;
  };
  leadsByType: Array<{ type: string; count: number }>;
  leadTrend: Array<{ date: string; count: number }>;
  monitors: Array<{
    id: string;
    name: string;
    url: string;
    uptimePct: number;
    lastLatencyMs: number | null;
    lastHealthy: boolean;
  }>;
}

export function DashboardClient() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then((r) => r.json())
      .then((json) => {
        if (json.ok) setData(json.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="h-64 animate-pulse rounded-2xl bg-white/5" />;
  }

  if (!data) {
    return <p className="text-sm text-red-300">Could not load dashboard metrics.</p>;
  }

  const cards = [
    { label: "New Leads", value: data.kpis.newLeads, sub: `${data.kpis.totalLeads} total`, icon: Inbox, href: "/admin/leads" },
    { label: "Open Tickets", value: data.kpis.openTickets, sub: "Active helpdesk", icon: Ticket, href: "/admin/tickets" },
    { label: "Subscribers", value: data.kpis.activeSubscribers, sub: "Active newsletter", icon: Mail, href: "/admin/subscribers" },
    { label: "AI Chat Sessions", value: data.kpis.totalChats, sub: "Gemini transcripts", icon: Bot, href: "/admin/chats" },
    { label: "Published Services", value: data.kpis.publishedServices, sub: `${data.kpis.publishedCases} cases · ${data.kpis.publishedPosts} posts`, icon: Layers, href: "/admin/content/services" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Executive Overview</h1>
          <p className="text-sm text-white/60">Live telemetry across inquiries, tickets, content, and uptime.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/leads" className="btn-electric px-4 py-2 text-xs">
            View Leads <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link href="/admin/settings" className="btn-ghost px-4 py-2 text-xs">
            Site Settings
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="rounded-2xl border border-white/10 bg-[#0B1A42]/80 p-5 transition hover:border-[#00D4FF]/45"
          >
            <div className="flex items-center justify-between text-white/60">
              <span className="text-xs font-semibold uppercase tracking-wider">{c.label}</span>
              <c.icon className="h-4 w-4 text-[#00D4FF]" />
            </div>
            <p className="mt-3 font-display text-3xl font-extrabold text-white">{c.value}</p>
            <p className="mt-1 text-xs text-white/50">{c.sub}</p>
          </Link>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-white/10 bg-[#0B1A42]/80 p-6 lg:col-span-7">
          <h2 className="font-display text-lg font-bold text-white">14-Day Lead Velocity</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.leadTrend}>
                <defs>
                  <linearGradient id="leadFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00D4FF" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#00D4FF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="date" tick={{ fill: "#94A3B8", fontSize: 11 }} tickFormatter={(v) => String(v).slice(5)} />
                <YAxis allowDecimals={false} tick={{ fill: "#94A3B8", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#050D26",
                    border: "1px solid rgba(0,212,255,0.3)",
                    borderRadius: "12px",
                  }}
                />
                <Area type="monotone" dataKey="count" stroke="#00D4FF" strokeWidth={2} fill="url(#leadFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0B1A42]/80 p-6 lg:col-span-5">
          <h2 className="font-display text-lg font-bold text-white">Leads by Channel</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.leadsByType}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="type" tick={{ fill: "#94A3B8", fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fill: "#94A3B8", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#050D26",
                    border: "1px solid rgba(255,168,0,0.35)",
                    borderRadius: "12px",
                  }}
                />
                <Bar dataKey="count" fill="#FFA800" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Monitors */}
      <div className="rounded-2xl border border-white/10 bg-[#0B1A42]/80 p-6">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
            <Activity className="h-5 w-5 text-[#00D4FF]" />
            <span>Active Uptime Monitors</span>
          </h2>
          <Link href="/admin/monitors" className="text-xs font-semibold text-[#00D4FF] hover:underline">
            Manage Monitors →
          </Link>
        </div>

        {data.monitors.length === 0 ? (
          <p className="mt-4 text-sm text-white/55">
            No monitors configured yet. Add client URLs in Uptime Monitors.
          </p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.monitors.map((m) => (
              <div key={m.id} className="rounded-xl border border-white/10 bg-[#050D26]/70 p-4">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-sm text-white">{m.name}</p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      m.lastHealthy
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-red-500/20 text-red-300"
                    }`}
                  >
                    {m.uptimePct}%
                  </span>
                </div>
                <p className="mt-1 truncate text-xs text-white/50">{m.url}</p>
                {m.lastLatencyMs !== null && (
                  <p className="mt-2 text-xs text-[#00D4FF]">{m.lastLatencyMs} ms last check</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
