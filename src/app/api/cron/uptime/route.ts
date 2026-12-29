import { db } from "@/server/db";
import { ok, err, handlePrismaError } from "@/server/api";
import { safeFetch } from "@/server/safe-fetch";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

  if (!cronSecret || token !== cronSecret) {
    return err("UNAUTHORIZED", "Invalid or missing CRON_SECRET", 401);
  }

  try {
    const monitors = await db.monitor.findMany({
      where: { isActive: true },
    });

    const results = [];
    for (const m of monitors) {
      const started = Date.now();
      let isHealthy = false;
      let statusCode = 0;
      let latencyMs = 0;

      try {
        const res = await safeFetch(m.url, { timeoutMs: 7000, maxBytes: 16 * 1024 });
        statusCode = res.statusCode;
        latencyMs = res.latencyMs;
        isHealthy = statusCode >= 200 && statusCode < 400;
      } catch {
        latencyMs = Date.now() - started;
        isHealthy = false;
        statusCode = 0;
      }

      const log = await db.uptimeLog.create({
        data: {
          monitorId: m.id,
          isHealthy,
          statusCode,
          latencyMs,
        },
      });
      results.push({ ...log, name: m.name, url: m.url });
    }

    return ok({ checked: results.length, results });
  } catch (e) {
    return handlePrismaError(e);
  }
}
