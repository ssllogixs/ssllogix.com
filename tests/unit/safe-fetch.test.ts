import { describe, it, expect } from "vitest";
import { isPublicIpAddress, assertSafeUrl } from "@/server/safe-fetch";

describe("SSRF safe-fetch IP & URL validation", () => {
  it("blocks private, loopback, link-local, and cloud metadata IPs", () => {
    expect(isPublicIpAddress("127.0.0.1")).toBe(false);
    expect(isPublicIpAddress("10.0.0.1")).toBe(false);
    expect(isPublicIpAddress("192.168.1.15")).toBe(false);
    expect(isPublicIpAddress("172.16.0.1")).toBe(false);
    expect(isPublicIpAddress("169.254.169.254")).toBe(false);
    expect(isPublicIpAddress("::1")).toBe(false);
    expect(isPublicIpAddress("::ffff:127.0.0.1")).toBe(false);
    expect(isPublicIpAddress("fc00::1")).toBe(false);
  });

  it("allows public unicast IPv4 and IPv6 addresses", () => {
    expect(isPublicIpAddress("1.1.1.1")).toBe(true);
    expect(isPublicIpAddress("8.8.8.8")).toBe(true);
    expect(isPublicIpAddress("2606:4700:4700::1111")).toBe(true);
  });

  it("rejects non-HTTP protocols and localhost URLs", async () => {
    await expect(assertSafeUrl("file:///etc/passwd")).rejects.toThrow();
    await expect(assertSafeUrl("http://localhost:3000/api/health")).rejects.toThrow();
    await expect(assertSafeUrl("http://169.254.169.254/latest/meta-data/")).rejects.toThrow();
    await expect(assertSafeUrl("http://user:pass@1.1.1.1/")).rejects.toThrow();
  });
});
