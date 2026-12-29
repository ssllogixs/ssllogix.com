import { db } from "@/server/db";
import { ok, err } from "@/server/api";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await db.$queryRaw`SELECT 1`;
    return ok({
      status: "healthy",
      timestamp: new Date().toISOString(),
      service: "ssl-logics",
    });
  } catch (e) {
    console.error("[HealthCheck Error]", e);
    return err("DB_UNAVAILABLE", "Database connection check failed", 503);
  }
}
