import { expect, test } from "@playwright/test";

/** Phase 1 foundation: routing, SEO basics and the admin guard. */

test("/ redirects to the Kenya store at /ke", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/ke$/); // URL ends in "/ke": matches "http://x/ke", rejects "http://x/ke/cart"; https://regex101.com/?regex=%5C%2Fke%24&testString=http%3A%2F%2Fx%2Fke%0Ahttp%3A%2F%2Fx%2Fke%2Fcart
});

test("store page has exactly one h1, the header, footer and Request a part link", async ({ page }) => {
  await page.goto("/ke");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Request a part" }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Cookie settings" })).toBeVisible();
});

test("WhatsApp is never offered for ordering", async ({ page }) => {
  await page.goto("/ke");
  await expect(page.getByText("Order via WhatsApp", { exact: false })).toHaveCount(0);
});

test("unknown country paths are 404", async ({ request }) => {
  expect((await request.get("/zz")).status()).toBe(404);
});

test("admin redirects signed-out visitors to staff sign-in and is noindex", async ({ request, page }) => {
  const response = await request.get("/admin/orders", { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(response.headers().location).toContain("/admin/sign-in");
  const signIn = await page.goto("/admin/sign-in");
  expect(signIn?.headers()["x-robots-tag"]).toContain("noindex");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/); // contains "noindex": matches "noindex, nofollow", rejects "index"; https://regex101.com/?regex=noindex&testString=noindex%2C%20nofollow%0Aindex
});

test("robots.txt blocks admin, account, cart and checkout", async ({ request }) => {
  const body = await (await request.get("/robots.txt")).text();
  ["/admin", "/ke/account", "/ke/cart", "/ke/checkout"].forEach((path) => expect(body).toContain(`Disallow: ${path}`));
});

test("security headers are sent", async ({ request }) => {
  const headers = (await request.get("/ke")).headers();
  expect(headers["strict-transport-security"]).toContain("max-age=");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
});
