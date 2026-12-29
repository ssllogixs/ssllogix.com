import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}

export function okList<T>(items: T[], page: number, limit: number, total: number) {
  return NextResponse.json(
    { ok: true, data: { items, page, limit, total } },
    { status: 200 }
  );
}

export function err(
  code: string,
  message: string,
  status = 400,
  fields?: Record<string, string[]>
) {
  return NextResponse.json(
    {
      ok: false,
      error: {
        code,
        message,
        ...(fields ? { fields } : {}),
      },
    },
    { status }
  );
}

export function zodErr(error: ZodError) {
  const fields: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_root";
    if (!fields[key]) fields[key] = [];
    fields[key].push(issue.message);
  }
  return err("VALIDATION_ERROR", "Invalid request payload", 400, fields);
}

export async function parseJson<T = unknown>(req: Request): Promise<T | null> {
  try {
    return (await req.json()) as T;
  } catch {
    return null;
  }
}

export function parsePagination(url: string | URL, defaultLimit = 20, maxLimit = 100) {
  const u = typeof url === "string" ? new URL(url) : url;
  const pageRaw = Number.parseInt(u.searchParams.get("page") || "1", 10);
  const limitRaw = Number.parseInt(u.searchParams.get("limit") || String(defaultLimit), 10);
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1;
  const limit = Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(limitRaw, maxLimit) : defaultLimit;
  const skip = (page - 1) * limit;
  const q = (u.searchParams.get("q") || "").trim();
  const status = (u.searchParams.get("status") || "").trim();
  const category = (u.searchParams.get("category") || "").trim();
  const type = (u.searchParams.get("type") || "").trim();
  return { page, limit, skip, q, status, category, type, searchParams: u.searchParams };
}

export function handlePrismaError(e: unknown) {
  const error = e as { code?: string; meta?: { target?: string[] }; message?: string };
  if (error?.code === "P2002") {
    return err("CONFLICT", "A record with this unique value already exists.", 409);
  }
  if (error?.code === "P2025") {
    return err("NOT_FOUND", "Requested record was not found.", 404);
  }
  console.error("[API Error]", e);
  return err("INTERNAL_ERROR", "An unexpected server error occurred.", 500);
}
