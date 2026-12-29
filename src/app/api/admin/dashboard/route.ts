import { db } from "@/server/db";
import { ok, err, handlePrismaError } from "@/server/api";
import { requireAdminSession } from "@/server/auth";
import { isDbUnavailable } from "@/server/catalog";
import { getMemoryDb } from "@/server/memory-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) return err("UNAUTHORIZED", "Admin session required", 401);

  try {
    const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

    const [
      totalLeads,
      newLeads,
      openTickets,
      activeSubscribers,
      totalChats,
      publishedServices,
      publishedPosts,
      publishedCases,
      leadsByType,
      recentLeads,
      monitors,
    ] = await Promise.all([
      db.lead.count(),
      db.lead.count({ where: { status: "NEW" } }),
      db.ticket.count({ where: { status: { in: ["OPEN", "IN_PROGRESS"] } } }),
      db.subscriber.count({ where: { unsubscribedAt: null } }),
      db.chatSession.count(),
      db.service.count({ where: { status: "PUBLISHED" } }),
      db.blogPost.count({ where: { status: "PUBLISHED" } }),
      db.caseStudy.count({ where: { status: "PUBLISHED" } }),
      db.lead.groupBy({ by: ["type"], _count: { _all: true } }),
      db.lead.findMany({
        where: { createdAt: { gte: fourteenDaysAgo } },
        select: { createdAt: true, type: true },
        orderBy: { createdAt: "asc" },
      }),
      db.monitor.findMany({
        where: { isActive: true },
        include: { logs: { orderBy: { checkedAt: "desc" }, take: 20 } },
      }),
    ]);

    const dayMap = new Map<string, number>();
    for (let i = 13; i >= 0; i--) {
      dayMap.set(new Date(Date.now() - i * 86400000).toISOString().slice(0, 10), 0);
    }
    for (const l of recentLeads) {
      const key = l.createdAt.toISOString().slice(0, 10);
      if (dayMap.has(key)) dayMap.set(key, (dayMap.get(key) || 0) + 1);
    }

    return ok({
      kpis: {
        totalLeads,
        newLeads,
        openTickets,
        activeSubscribers,
        totalChats,
        publishedServices,
        publishedPosts,
        publishedCases,
      },
      leadsByType: leadsByType.map((g) => ({ type: g.type, count: g._count._all })),
      leadTrend: Array.from(dayMap.entries()).map(([date, count]) => ({ date, count })),
      monitors: monitors.map((m) => {
        const total = m.logs.length;
        const healthy = m.logs.filter((l) => l.isHealthy).length;
        return {
          id: m.id,
          name: m.name,
          url: m.url,
          uptimePct: total ? Math.round((healthy / total) * 1000) / 10 : 100,
          lastLatencyMs: m.logs[0]?.latencyMs ?? null,
          lastHealthy: m.logs[0]?.isHealthy ?? true,
        };
      }),
    });
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const mem = getMemoryDb();
      const dayMap = new Map<string, number>();
      for (let i = 13; i >= 0; i--) {
        dayMap.set(new Date(Date.now() - i * 86400000).toISOString().slice(0, 10), 0);
      }
      const typeMap = new Map<string, number>();
      for (const l of mem.leads) {
        typeMap.set(l.type, (typeMap.get(l.type) || 0) + 1);
        const key = l.createdAt.toISOString().slice(0, 10);
        if (dayMap.has(key)) dayMap.set(key, (dayMap.get(key) || 0) + 1);
      }
      return ok({
        kpis: {
          totalLeads: mem.leads.length,
          newLeads: mem.leads.filter((l) => l.status === "NEW").length,
          openTickets: mem.tickets.filter((t) => t.status === "OPEN" || t.status === "IN_PROGRESS").length,
          activeSubscribers: mem.subscribers.filter((s) => !s.unsubscribedAt).length,
          totalChats: mem.chats.length,
          publishedServices: (mem.cms.services || []).filter((s) => s.status === "PUBLISHED").length,
          publishedPosts: (mem.cms.posts || []).filter((p) => p.status === "PUBLISHED").length,
          publishedCases: (mem.cms["case-studies"] || []).filter((c) => c.status === "PUBLISHED").length,
        },
        leadsByType: Array.from(typeMap.entries()).map(([type, count]) => ({ type, count })),
        leadTrend: Array.from(dayMap.entries()).map(([date, count]) => ({ date, count })),
        monitors: mem.monitors.map((m) => ({
          id: m.id,
          name: m.name,
          url: m.url,
          uptimePct: 100,
          lastLatencyMs: m.logs[0]?.latencyMs ?? 120,
          lastHealthy: m.logs[0]?.isHealthy ?? true,
        })),
      });
    }
    return handlePrismaError(e);
  }
}
