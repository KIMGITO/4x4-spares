import { expect, test } from "@playwright/test";
import { clearIpLimits, codeFor, db, newPhone, onPath, requestCode, typeCode } from "./support";

/**
 * Phase 3: sign-in and My account (screens 8 to 11). C-04, C-05, C-06 from docs/flows.md.
 * Runs against the dev server, where SMS codes go to the log instead of Africa's Talking (D-77);
 * the tests read the code from the verification table, as only the server can see it.
 */

const MS_PER_MINUTE = 60_000;
/** C-06: a code used after 11 minutes. */
const EXPIRED_AFTER_MINUTES = 11;
const WRONG_CODE = "000000";
/** Wrong codes allowed before the lock (C-05). */
const ATTEMPTS = 5;
const NOT_FOUND = 404;
const JOURNEY_TIMEOUT_MS = 180_000;
const CODE_LIFETIME_MINUTES = 10;

test.describe("sign-in and My account (Phase 3)", () => {
  test.skip(!db, "Needs DATABASE_URL (local Postgres)");

  test.beforeEach(async () => {
    await clearIpLimits();
  });

  test("sign-in page: Google first when configured, email, then phone; noindex", async ({ page }) => {
    await page.goto("/ke/sign-in");
    await expect(page.getByRole("heading", { level: 1, name: "Welcome back" })).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();
    await expect(page.getByRole("link", { name: "Use my phone number instead" })).toBeVisible();
    expect(await page.locator('meta[name="robots"]').getAttribute("content")).toContain("noindex");
    // No store header or footer on sign-in (screens 8, 9).
    await expect(page.getByRole("navigation", { name: "Categories" })).toHaveCount(0);
  });

  test("C-05: five wrong codes lock code entry for 15 minutes, with the reason", async ({ page }) => {
    const { local } = newPhone();
    await requestCode(page, local);
    const warnings = Array.from({ length: ATTEMPTS - 1 }, (_, index) => ATTEMPTS - 1 - index);
    await warnings.reduce(async (previous, left) => {
      await previous;
      await typeCode(page, WRONG_CODE);
      await expect(page.getByRole("main").getByRole("alert")).toContainText(`${left} ${left === 1 ? "try" : "tries"} left`);
    }, Promise.resolve());
    await typeCode(page, WRONG_CODE);
    await expect(page.getByRole("main").getByRole("alert")).toContainText("locked for 15 minutes");
    // Asking for a new code does not get round the lock.
    await page.goto("/ke/sign-in/phone");
    await page.getByLabel("Phone number").fill(local);
    await page.getByRole("button", { name: "Send code" }).click();
    await expect(page.getByRole("main").getByRole("alert")).toContainText("locked for");
  });

  test("C-06: a code used after 11 minutes is rejected as expired; a new one can be requested", async ({ page }) => {
    const { local, e164 } = newPhone();
    await requestCode(page, local);
    const code = await codeFor(e164);
    await db!.query("update verification set expires_at = now() - $1 * interval '1 millisecond' where identifier = $2", [
      (EXPIRED_AFTER_MINUTES - CODE_LIFETIME_MINUTES) * MS_PER_MINUTE,
      `phone-number-otp-${e164}`,
    ]);
    await typeCode(page, code);
    await expect(page.getByRole("main").getByRole("alert")).toContainText("expired");
    await page.getByRole("link", { name: "Use a different number" }).click();
    await page.getByLabel("Phone number").fill(local);
    await page.getByRole("button", { name: "Send code" }).click();
    await page.waitForURL(onPath("/ke/sign-in/verify"));
  });

  test("C-04 (return): signing in returns the customer to the page they were on", async ({ page }) => {
    const { local, e164 } = newPhone();
    const product = "/ke/brakes/prado-150-front-brake-pads";
    await requestCode(page, local, product);
    await typeCode(page, await codeFor(e164));
    await page.waitForURL(onPath(product));
    // The header now shows the account (phone sign-ups are named "Customer" until they change it).
    await expect(page.getByRole("link", { name: "Account: Customer" }).first()).toBeVisible();
  });

  test("My account: garage, address, privacy, sign out", async ({ page }) => {
    // The longest journey in the suite (sign-in, four account pages, export, sign-out).
    test.setTimeout(JOURNEY_TIMEOUT_MS);
    const { local, e164 } = newPhone();
    await requestCode(page, local);
    await typeCode(page, await codeFor(e164));
    await page.waitForURL(onPath("/ke/account"));
    await expect(page.getByRole("heading", { level: 1, name: "My orders" })).toBeVisible();
    await expect(page.getByText("No orders yet")).toBeVisible();

    await page.getByRole("link", { name: "My garage" }).first().click();
    await page.waitForSelector("html[data-hydrated]");
    await page.getByRole("button", { name: "Model" }).click();
    await page.getByRole("option", { name: "Toyota Prado 150" }).click();
    await page.getByRole("button", { name: "Add to my garage" }).click();
    await expect(page.getByText("1 saved vehicle")).toBeVisible();

    await page.getByRole("link", { name: "Addresses" }).first().click();
    await page.getByLabel("Who receives it").fill("Test Customer");
    await page.getByLabel("Their phone number").fill(local);
    await page.getByRole("button", { name: "Town" }).click();
    await page.getByRole("option").first().click();
    await page.getByLabel("Estate, street and house").fill("Kilimani, Test Road 1");
    await page.getByRole("button", { name: "Save address" }).click();
    await expect(page.getByText("Default", { exact: true })).toBeVisible();

    await page.getByRole("link", { name: "Privacy" }).first().click();
    await page.getByLabel("Full name").fill("Test Customer");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByRole("main").getByRole("status")).toContainText("saved");
    const download = await page.request.get("/api/account/export");
    const data = (await download.json()) as { profile: { name: string }; garage: unknown[]; addresses: unknown[] };
    expect(data.profile.name).toBe("Test Customer");
    expect(data.garage).toHaveLength(1);
    expect(data.addresses).toHaveLength(1);
    const text = JSON.stringify(data).toLowerCase();
    expect(text).not.toContain("token");
    expect(text).not.toContain("password");

    await page.getByRole("button", { name: "Sign out" }).first().click();
    await page.waitForURL(onPath("/ke"));
    await page.goto("/ke/account");
    await page.waitForURL((url) => url.pathname === "/ke/sign-in" && url.searchParams.get("next") === "/ke/account");
  });

  test("auth endpoints that skip the lock are closed to browsers", async ({ request }) => {
    const response = await request.post("/api/auth/phone-number/verify", { data: { phoneNumber: "+254700000000", code: "123456" } });
    expect(response.status()).toBe(NOT_FOUND);
  });
});
