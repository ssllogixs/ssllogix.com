import dns from "dns/promises";
import ipaddr from "ipaddr.js";

const BLOCKED_RANGES = new Set([
  "unspecified",
  "broadcast",
  "multicast",
  "linkLocal",
  "loopback",
  "carrierGradeNat",
  "private",
  "reserved",
  "uniqueLocal",
  "ipv4Mapped",
  "rfc6145",
  "rfc6052",
  "6to4",
  "teredo",
  "benchmarking",
  "amt",
  "as112",
  "deprecated",
  "orchid2",
  "droneRemoteIdProtocolEntityTags",
]);

export function isPublicIpAddress(ip: string): boolean {
  try {
    let parsed = ipaddr.parse(ip);
    if (parsed.kind() === "ipv6" && (parsed as ipaddr.IPv6).isIPv4MappedAddress()) {
      parsed = (parsed as ipaddr.IPv6).toIPv4Address();
    }
    const range = parsed.range();
    if (BLOCKED_RANGES.has(range)) return false;
    if (range !== "unicast") return false;

    // Explicit guard for cloud metadata IPv4 (169.254.169.254)
    if (parsed.toString() === "169.254.169.254") return false;
    return true;
  } catch {
    return false;
  }
}

export async function assertSafeUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error("Invalid URL format");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Only http and https URLs are permitted");
  }

  if (parsed.username || parsed.password) {
    throw new Error("URLs containing credentials are not permitted");
  }

  const hostname = parsed.hostname.toLowerCase();
  if (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal")
  ) {
    throw new Error("Local or internal hostnames are blocked");
  }

  // If hostname is already an IP literal
  if (ipaddr.isValid(hostname)) {
    if (!isPublicIpAddress(hostname)) {
      throw new Error("Target IP address is private or reserved");
    }
    return parsed;
  }

  // Resolve DNS records and validate every returned address
  const records = await dns.lookup(hostname, { all: true, verbatim: true });
  if (!records.length) {
    throw new Error("Hostname could not be resolved");
  }

  for (const rec of records) {
    if (!isPublicIpAddress(rec.address)) {
      throw new Error("Resolved IP address is private, loopback, or metadata");
    }
  }

  return parsed;
}

export interface SafeFetchResult {
  finalUrl: string;
  statusCode: number;
  latencyMs: number;
  headers: Record<string, string>;
  bodyText: string;
}

export async function safeFetch(
  rawUrl: string,
  options?: { timeoutMs?: number; maxBytes?: number; maxRedirects?: number }
): Promise<SafeFetchResult> {
  const timeoutMs = options?.timeoutMs ?? 8000;
  const maxBytes = options?.maxBytes ?? 512 * 1024;
  const maxRedirects = options?.maxRedirects ?? 5;

  let currentUrl = (await assertSafeUrl(rawUrl)).toString();
  const startedAt = Date.now();

  for (let hop = 0; hop <= maxRedirects; hop++) {
    const res = await fetch(currentUrl, {
      method: "GET",
      redirect: "manual",
      headers: {
        "User-Agent": "SSLLogics-Inspector/1.0 (+https://ssllogics.com)",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location");
      if (!loc) {
        return {
          finalUrl: currentUrl,
          statusCode: res.status,
          latencyMs: Date.now() - startedAt,
          headers: Object.fromEntries(res.headers.entries()),
          bodyText: "",
        };
      }
      const nextUrl = new URL(loc, currentUrl).toString();
      currentUrl = (await assertSafeUrl(nextUrl)).toString();
      continue;
    }

    const reader = res.body?.getReader();
    const chunks: Uint8Array[] = [];
    let received = 0;

    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          received += value.byteLength;
          if (received > maxBytes) {
            chunks.push(value.slice(0, Math.max(0, value.byteLength - (received - maxBytes))));
            await reader.cancel();
            break;
          }
          chunks.push(value);
        }
      }
    }

    const decoder = new TextDecoder("utf-8", { fatal: false });
    const bodyText = chunks.map((c) => decoder.decode(c, { stream: true })).join("") + decoder.decode();

    return {
      finalUrl: currentUrl,
      statusCode: res.status,
      latencyMs: Date.now() - startedAt,
      headers: Object.fromEntries(res.headers.entries()),
      bodyText,
    };
  }

  throw new Error("Too many redirects");
}

export interface AuditReport {
  finalUrl: string;
  statusCode: number;
  latencyMs: number;
  https: boolean;
  title: string | null;
  metaDescription: string | null;
  hasViewport: boolean;
  hasH1: boolean;
  securityHeaders: {
    csp: boolean;
    hsts: boolean;
    xContentTypeOptions: boolean;
    xFrameOptions: boolean;
  };
  score: number;
  recommendations: string[];
}

export async function runWebsiteAudit(url: string): Promise<AuditReport> {
  const result = await safeFetch(url, { timeoutMs: 9000, maxBytes: 256 * 1024 });
  const html = result.bodyText;
  const https = result.finalUrl.startsWith("https://");

  const titleMatch = html.match(/<title[^>]*>([^<]{1,200})<\/title>/i);
  const descMatch = html.match(
    /<meta[^>]+name=["']description["'][^>]+content=["']([^"']{1,320})["']/i
  );
  const hasViewport = /<meta[^>]+name=["']viewport["']/i.test(html);
  const hasH1 = /<h1[\s>]/i.test(html);

  const h = result.headers;
  const securityHeaders = {
    csp: Boolean(h["content-security-policy"]),
    hsts: Boolean(h["strict-transport-security"]),
    xContentTypeOptions: (h["x-content-type-options"] || "").toLowerCase() === "nosniff",
    xFrameOptions: Boolean(h["x-frame-options"]),
  };

  let score = 40;
  const recommendations: string[] = [];

  if (result.statusCode >= 200 && result.statusCode < 300) score += 10;
  else recommendations.push(`HTTP status returned ${result.statusCode}; ensure primary URL responds 200 OK.`);

  if (https) score += 10;
  else recommendations.push("Enforce HTTPS across all pages with automatic TLS redirects.");

  if (result.latencyMs < 800) score += 10;
  else if (result.latencyMs < 1800) score += 5;
  else recommendations.push(`Initial server response was ${result.latencyMs}ms; optimize TTFB with edge caching.`);

  if (titleMatch?.[1]?.trim()) score += 7;
  else recommendations.push("Add a clear, keyword-rich <title> tag.");

  if (descMatch?.[1]?.trim()) score += 6;
  else recommendations.push("Add a compelling meta description (120–160 characters) for search snippets.");

  if (hasViewport) score += 5;
  else recommendations.push("Add a responsive viewport meta tag for mobile Core Web Vitals.");

  if (hasH1) score += 4;
  else recommendations.push("Include a clear primary <h1> heading on the landing page.");

  if (securityHeaders.csp) score += 2;
  else recommendations.push("Configure a Content-Security-Policy (CSP) header.");

  if (securityHeaders.hsts) score += 2;
  else recommendations.push("Enable Strict-Transport-Security (HSTS) header.");

  if (securityHeaders.xContentTypeOptions) score += 2;
  else recommendations.push("Add X-Content-Type-Options: nosniff.");

  if (securityHeaders.xFrameOptions) score += 2;
  else recommendations.push("Add X-Frame-Options or CSP frame-ancestors protection.");

  return {
    finalUrl: result.finalUrl,
    statusCode: result.statusCode,
    latencyMs: result.latencyMs,
    https,
    title: titleMatch?.[1]?.trim() ?? null,
    metaDescription: descMatch?.[1]?.trim() ?? null,
    hasViewport,
    hasH1,
    securityHeaders,
    score: Math.min(100, score),
    recommendations,
  };
}
