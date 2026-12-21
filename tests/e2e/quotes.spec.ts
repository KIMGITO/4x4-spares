/* eslint-disable ts-patterns/no-magic-numbers -- amounts and HTTP codes are test data */
import { randomBytes, randomUUID } from "node:crypto";
import { expect, type Page, test } from "@playwright/test";
import { TEST_CRON_SECRET } from "../support/fake-paystack-config";
import { fakePopup, popup, pressPay, settle } from "./paystack";
import { db, ready } from "./support";

/**
 * Pay a quote (screen 13), signed out, from the link: the customer's side of C-14 and C-15.
 * The admin screen that sends quotes comes in Phase 5; its server function is tested in tests/db/quotes.test.ts.
 */
interface SentQuote {
  readonly id: string;
  readonly token: string;
}

async function sentQuote(validFor = "2 days"): Promise<SentQuote> {
  const [id, token] = [randomUUID(), randomBytes(16).toString("base64url")];
  await db!.query(
    `insert into "order" (id, request_id, country_code, status, ships_from_dubai, contact_name, phone_number, zone_name, town, method_name, items_minor, shipping_minor, duty_vat_minor, clearing_minor, delivery_minor, total_minor, arrives_from, arrives_to, tracking_token, updated_at)
     values ($1, $2, 'ke', 'awaiting_approval', true, 'Wanjiru Kamau', '+254700000001', 'Nakuru', 'Nakuru', 'Sea freight', 38500000, 2800000, 9000000, 650000, 450000, 51400000, '2027-02-02', '2027-02-16', $3, now())`,
    [id, randomUUID(), randomBytes(16).toString("base64url")],
  );
  await db!.query("insert into order_line (id, order_id, name, quantity, unit_price_minor, stock_location, needs_quote) values ($1, $2, 'Engine 1KD-FTV, used, tested', 1, 38500000, 'dubai', true)", [randomUUID(), id]);
  await db!.query("insert into quote (order_id, token, expires_at) values ($1, $2, now() + $3::interval)", [id, token, validFor]);
  return { id, token };
}

async function statusOf(id: string): Promise<string> {
  const { rows } = await db!.query<{ status: string }>('select status::text from "order" where id = $1', [id]);
  return rows[0]!.status;
}

async function open(page: Page, { token }: SentQuote): Promise<void> {
  await page.goto(`/ke/quote/${token}`);
  await ready(page);
}

test.describe("pay or decline a quote (Phase 4)", () => {
  test.skip(!db, "Needs DATABASE_URL (local Postgres)");
  test.setTimeout(180_000);

  test("C-14: the link shows every charge and the total, and paying it marks the order paid", async ({ page }) => {
    const quote = await sentQuote();
    await fakePopup(page);
    await open(page, quote);
    await expect(page.getByRole("heading", { level: 1, name: "Quote for your request" })).toBeVisible();
    await expect(page.locator("dl")).toContainText("Sea freight shipping");
    await expect(page.locator("dl")).toContainText("KES 514,000");
    await expect(page.getByText(/Estimated arrival: 2–16 Feb 2027/)).toBeVisible();
    await expect(page.getByText(/Nothing has been charged. This quote is valid until/)).toBeVisible();
    // Only the first name: the link may be forwarded.
    await expect(page.getByText("Kamau")).toHaveCount(0);
    await expect(page.getByText("+254700000001")).toHaveCount(0);
    expect(await page.locator('meta[name="robots"]').getAttribute("content")).toContain("noindex");
    await pressPay(page);
    const { rows } = await db!.query<{ reference: string }>("select reference from payment_attempt where order_id = $1", [quote.id]);
    await settle(page, rows[0]!.reference, { status: "success", receipt_number: "SLL7QUOTE1" });
    await popup(page, "onSuccess");
    await page.waitForURL(/\/ke\/track\//);
    expect(await statusOf(quote.id)).toBe("paid");
  });

  test("C-15: declining closes the request with nothing charged", async ({ page }) => {
    const quote = await sentQuote();
    await open(page, quote);
    await page.getByRole("button", { name: "Decline quote" }).click();
    await page.getByRole("button", { name: "Yes, decline" }).click();
    await expect(page.getByText("You declined this quote")).toBeVisible();
    await expect(page.getByRole("button", { name: /^Pay/ })).toHaveCount(0);
    expect(await statusOf(quote.id)).toBe("declined");
  });

  test("an expired quote cannot be paid, even before the scheduled job closes it", async ({ page, request }) => {
    const quote = await sentQuote("-1 minute");
    await open(page, quote);
    await expect(page.getByText("This quote has expired")).toBeVisible();
    await expect(page.getByRole("button", { name: /^Pay/ })).toHaveCount(0);
    expect(await statusOf(quote.id)).toBe("awaiting_approval");
    expect((await request.post("/api/scheduled")).status()).toBe(401);
    expect((await request.post("/api/scheduled", { headers: { authorization: `Bearer ${TEST_CRON_SECRET}` } })).status()).toBe(200);
    expect(await statusOf(quote.id)).toBe("expired");
  });
});
