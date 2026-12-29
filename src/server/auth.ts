import crypto from "crypto";
import argon2 from "argon2";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { db } from "./db";
import { getMemoryDb, newMemId } from "./memory-store";
import { isDbUnavailable } from "./catalog";

export const ADMIN_COOKIE_NAME = "ssl_admin_session";
const SESSION_MAX_AGE_SECONDS = 8 * 60 * 60; // 8 hours

function getSecretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("SESSION_SECRET must be configured in production.");
    }
    return new TextEncoder().encode("dev-only-ssl-logics-session-secret-key-2026");
  }
  return new TextEncoder().encode(secret);
}

export interface AdminTokenPayload {
  sub: "admin";
  sv: number;
}

export async function signAdminToken(sessionVersion: number): Promise<string> {
  return new SignJWT({ sv: sessionVersion })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("admin")
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifyAdminToken(token: string): Promise<AdminTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: ["HS256"],
    });
    if (payload.sub !== "admin" || typeof payload.sv !== "number") {
      return null;
    }
    return { sub: "admin", sv: payload.sv };
  } catch {
    return null;
  }
}

export async function setAdminSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: "/",
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
}

/**
 * Verifies admin session cookie AND re-checks sessionVersion against PostgreSQL.
 */
export async function requireAdminSession(): Promise<{
  id: number;
  sessionVersion: number;
  lastLoginAt: Date | null;
} | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifyAdminToken(token);
  if (!payload) return null;

  try {
    const admin = await db.admin.findUnique({
      where: { id: 1 },
      select: { id: true, sessionVersion: true, lastLoginAt: true },
    });

    if (!admin || admin.sessionVersion !== payload.sv) {
      return null;
    }
    return admin;
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      const mem = getMemoryDb().admin;
      if (mem.sessionVersion !== payload.sv) return null;
      return { id: mem.id, sessionVersion: mem.sessionVersion, lastLoginAt: mem.lastLoginAt };
    }
    return null;
  }
}

export async function hashPassword(plain: string): Promise<string> {
  return argon2.hash(plain, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 1,
  });
}

export async function verifyPassword(hash: string, plain: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, plain);
  } catch {
    return false;
  }
}

export function getClientIp(req: Request): string {
  const cfIp = req.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "127.0.0.1";
}

export function hashIp(ip: string): string {
  const salt = process.env.SESSION_SECRET || "ssl-logics-ip-salt";
  return crypto.createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

/**
 * Rejects mutating requests with a foreign Origin header (CSRF defense).
 */
export function verifySameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // non-browser / same-origin CLI / Postman

  try {
    const originUrl = new URL(origin);
    const allowedHosts = new Set<string>();

    const hostHeader = req.headers.get("x-forwarded-host") || req.headers.get("host");
    if (hostHeader) allowedHosts.add(hostHeader.toLowerCase());

    if (process.env.NEXT_PUBLIC_SITE_URL) {
      allowedHosts.add(new URL(process.env.NEXT_PUBLIC_SITE_URL).host.toLowerCase());
    }

    return allowedHosts.has(originUrl.host.toLowerCase());
  } catch {
    return false;
  }
}

export function generateTicketCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(6);
  let suffix = "";
  for (let i = 0; i < 6; i++) {
    suffix += chars[bytes[i] % chars.length];
  }
  return `SSL-${suffix}`;
}

export function generateSecretToken(): string {
  return crypto.randomBytes(24).toString("base64url");
}

export function hashSecretToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, "utf8"), Buffer.from(b, "utf8"));
}

export async function logAudit(
  action: string,
  entity: string,
  entityId?: string | null,
  ipHash?: string | null
): Promise<void> {
  try {
    await db.auditLog.create({
      data: {
        action,
        entity,
        entityId: entityId ?? null,
        ipHash: ipHash ?? null,
      },
    });
  } catch (e) {
    if (process.env.NODE_ENV !== "production" && isDbUnavailable(e)) {
      getMemoryDb().auditLogs.unshift({
        id: newMemId("audit"),
        action,
        entity,
        entityId: entityId ?? null,
        ipHash: ipHash ?? null,
        createdAt: new Date(),
      });
      return;
    }
    console.error("[AuditLog Error]", e);
  }
}
