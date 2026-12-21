/* eslint-disable ts-patterns/no-magic-numbers -- amounts and HTTP codes are test data */
import { randomBytes, randomUUID } from "node:crypto";
import { expect, type Page, test } from "@playwright/test";
import { clearIpLimits, db, ready, signIn } from "./support";

/** Phase 4: tracking link and My orders (screens 11 and 14). C-17 (customer side) and C-18 from docs/flows.md. */
interface TestOrder {
  readonly id: string;
  readonly seq: number;
  readonly token: string;
}

async function shippedOrder(phone: string | null): Promise<TestOrder> {
  const [id, token] = [randomUUID(), randomBytes(16).toString("base64url")];
  const { rows } = await db!.query<{ seq: number }>(
    `insert into "order" (id, request_id, country_code, user_id, status, ships_from_dubai, contact_name, phone_number, email, address_details, zone_name, town, method_code, method_name,
       items_minor, shipping_minor, duty_vat_minor, clearing_minor, delivery_minor, total_minor, chargeable_grams, arrives_from, arrives_to, legs, tracking_token, paid_at, updated_at)
     values ($1, $2, 'ke', (select id from "user" where phone_number = $4), 'shipped', true, 'Wanjiru Kamau', '+254711222333', 'wanjiru@example.com', 'Section 58', 'Nakuru', 'Nakuru', 'air_economy', 'Air economy',
       650000, 265000, 138000, 50000, 65000, 1168000, 2100, now(), now(), $5, $3, now(), now()) returning seq`,
    [
      id,
      randomUUID(),
      token,
      phone,
      JSON.stringify([["dispatch", 1, 2], ["transit", 2, 3], ["clearing", 2, 3], ["local", 1, 2]].map(([key, min, max]) => ({ key, label: key, days: { min, max } }))),
    ],
  );
  await db!.query("insert into order_line (id, order_id, name, quantity, unit_price_minor, stock_location) values ($1, $2, 'Front Brake Pads', 1, 650000, 'dubai')", [randomUUID(), id]);
  await db!.query("insert into shipment (order_id, carrier, tracking_number, updated_at) values ($1, 'Emirates SkyCargo', '176-1234 5675', now())", [id]);
  await db!.query("insert into payment_attempt (id, order_id, reference, amount_minor, channel, status, receipt) values ($1, $2, $3, 1168000, 'mpesa', 'succeeded', 'SLL7TRACK1')", [randomUUID(), id, `test-${id}`]);
  const steps = ["awaiting_payment", "paid", "packed", "shipped"];
  await Promise.all(steps.map((step, index) => db!.query("insert into order_event (id, order_id, at, to_status) values ($1, $2, now() - $3::interval, $4::order_status)", [randomUUID(), id, `${steps.length - index} minutes`, step])));
  return { id, seq: rows[0]!.seq, token };
}

const main = (page: Page) => page.getByRole("main");

test.describe("tracking and My orders (Phase 4)", () => {
  test.skip(!db, "Needs DATABASE_URL (local Postgres)");
  test.setTimeout(180_000);

  test("C-17, C-18: the link works signed out, with status, dates and carrier, first name and town only", async ({ page }) => {
    const order = await shippedOrder(null);
    await page.goto(`/ke/track/${order.token}`);
    await expect(page.getByRole("heading", { level: 1, name: /^Arriving / })).toBeVisible();
    await expect(main(page)).toContainText("Hi Wanjiru.");
    await expect(main(page)).toContainText("Nakuru");
    await expect(main(page)).toContainText("Emirates SkyCargo, 176-1234 5675");
    await expect(main(page).locator('[aria-current="step"]')).toContainText("Flying to Nairobi");
    await expect(main(page)).toContainText(/Customs clearedEstimated/);
    const html = await page.content();
    ["Kamau", "711222333", "wanjiru@example.com", "Section 58", "SLL7TRACK1", "11,680", "1168000"].forEach((secret) => expect(html).not.toContain(secret));
    expect(await page.locator('meta[name="robots"]').getAttribute("content")).toContain("noindex");
  });

  test("a wrong tracking link shows nothing", async ({ page }) => {
    await page.goto("/ke/track/not-a-real-token");
    await expect(page.getByText("Shipment progress")).toHaveCount(0);
  });

  test("My orders: list, filter, order page with charges, and update settings", async ({ page }) => {
    const { e164 } = await signIn(page, "/ke/account");
    await expect(page.getByText("No orders yet")).toBeVisible();
    const order = await shippedOrder(e164);
    await page.reload();
    await ready(page);
    await expect(page.getByRole("heading", { name: `Order 4PC-${order.seq}` })).toBeVisible();
    await expect(main(page)).toContainText("KES 11,680");
    await page.getByRole("link", { name: "Delivered", exact: true }).click();
    await expect(page.getByText("No orders here")).toBeVisible();
    await page.getByRole("link", { name: "In progress", exact: true }).click();
    await main(page).getByRole("link", { name: "Track order" }).click();
    await page.waitForURL(new RegExp(`/ke/account/orders/${order.id}`));
    await expect(main(page)).toContainText("M-Pesa, SLL7TRACK1");
    await expect(main(page)).toContainText("Section 58, Nakuru");
    await expect(main(page)).toContainText("Total paid");
    await page.getByRole("switch", { name: "SMS updates" }).click();
    await expect.poll(async () => (await db!.query("select notify_sms from \"order\" where id = $1", [order.id])).rows[0]).toEqual({ notify_sms: false });
  });

  test("another customer cannot open the order, and a paid order holds up account deletion", async ({ page, browser }) => {
    const { e164 } = await signIn(page, "/ke/account");
    const order = await shippedOrder(e164);
    await clearIpLimits();
    const other = await (await browser.newContext()).newPage();
    await signIn(other, "/ke/account");
    await other.goto(`/ke/account/orders/${order.id}`);
    await expect(other.getByText("Section 58")).toHaveCount(0);
    await expect(other.getByText("Shipment progress")).toHaveCount(0);
    await other.close();
    await page.goto("/ke/account/privacy");
    await ready(page);
    await page.getByLabel("Type DELETE to confirm").fill("DELETE");
    await page.getByRole("button", { name: "Delete my account" }).click();
    await expect(main(page).getByRole("alert")).toContainText("not delivered yet");
  });
});
