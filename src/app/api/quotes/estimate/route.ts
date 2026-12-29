import { ok, zodErr, parseJson, handlePrismaError } from "@/server/api";
import { quoteEstimateSchema } from "@/lib/schemas";
import { estimateQuoteFromDb } from "@/server/pricing";

export async function POST(req: Request) {
  const body = await parseJson(req);
  const parsed = quoteEstimateSchema.safeParse(body);
  if (!parsed.success) return zodErr(parsed.error);

  try {
    const estimate = await estimateQuoteFromDb(
      parsed.data.serviceSlugs,
      parsed.data.tier,
      parsed.data.timeline
    );
    return ok(estimate);
  } catch (e) {
    return handlePrismaError(e);
  }
}
