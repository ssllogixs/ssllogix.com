import { test, expect } from "@playwright/test";

test.describe("SSL Logics Smoke Suite", () => {
  test("home page renders hero, navigation, and motion toggle", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("header")).toBeVisible();
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.getByRole("button", { name: /motion/i })).toBeVisible();
  });

  test("core public routes load without 500 errors", async ({ page }) => {
    for (const route of [
      "/what-we-do",
      "/services",
      "/pricing",
      "/fyp-assistance",
      "/free-audit",
      "/about",
      "/faq",
      "/support",
      "/contact",
      "/privacy",
      "/terms",
      "/cookies",
    ]) {
      const res = await page.goto(route);
      expect(res?.status(), `Route ${route} should succeed`).toBeLessThan(400);
    }
  });

  test("unauthenticated /admin redirects to /admin/login", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });
});
