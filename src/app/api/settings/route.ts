import { ok } from "@/server/api";
import { getSiteSettings } from "@/server/site-data";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await getSiteSettings();
  return ok(settings);
}
