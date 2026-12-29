import { describe, it, expect } from "vitest";
import { escapeCsvCell, toCsv, slugify, sanitizeHref } from "@/lib/utils";
import { normalizeTheme, DEFAULT_THEME } from "@/lib/theme";
import { adminChangePasswordSchema, contactFormSchema } from "@/lib/schemas";

describe("utilities and validation schemas", () => {
  it("neutralizes CSV formula injection cells", () => {
    expect(escapeCsvCell("=CMD|' /C calc'!A0")).toBe("'=CMD|' /C calc'!A0");
    expect(escapeCsvCell("+SUM(A1:A2)")).toBe("'+SUM(A1:A2)");
    const csv = toCsv(["Name", "Note"], [["Alice", "Hello, \"World\""]]);
    expect(csv).toContain('"Hello, ""World"""');
  });

  it("slugifies and sanitizes hrefs safely", () => {
    expect(slugify("ERP & Management System!")).toBe("erp-management-system");
    expect(sanitizeHref("javascript:alert(1)")).toBe("/");
    expect(sanitizeHref("/services/seo")).toBe("/services/seo");
    expect(sanitizeHref("https://ssllogics.com")).toBe("https://ssllogics.com");
  });

  it("normalizes theme tokens strictly to hex", () => {
    const t = normalizeTheme({ navy: "#000000", cyan: "not-a-hex" });
    expect(t.navy).toBe("#000000");
    expect(t.cyan).toBe(DEFAULT_THEME.cyan);
  });

  it("enforces 14+ char admin password and valid contact payload", () => {
    expect(
      adminChangePasswordSchema.safeParse({
        currentPassword: "old-password-1234",
        newPassword: "short",
      }).success
    ).toBe(false);

    expect(
      contactFormSchema.safeParse({
        fullName: "Ada Lovelace",
        email: "ada@example.com",
        message: "Looking to architect an enterprise ERP platform.",
      }).success
    ).toBe(true);
  });
});
