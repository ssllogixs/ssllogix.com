const CLOUDFLARE_TEST_SECRET = "1x0000000000000000000000000000000AA";

export async function verifyTurnstile(token: string | undefined, remoteIp?: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;

  // In non-production dev/test environments, allow Cloudflare test secret or unset key seamlessly
  if (process.env.NODE_ENV !== "production") {
    if (!secret || secret === CLOUDFLARE_TEST_SECRET) {
      return true;
    }
  }

  if (!secret) {
    console.warn("[Turnstile] TURNSTILE_SECRET_KEY missing in production.");
    return false;
  }

  if (!token || token.trim().length < 4) {
    return false;
  }

  try {
    const formData = new URLSearchParams();
    formData.set("secret", secret);
    formData.set("response", token);
    if (remoteIp) formData.set("remoteip", remoteIp);

    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData.toString(),
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return Boolean(data.success);
  } catch (e) {
    console.error("[Turnstile] Verification failed:", e);
    return false;
  }
}
