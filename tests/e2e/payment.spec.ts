/* eslint-disable ts-patterns/no-magic-numbers -- amounts and HTTP codes are test data */
import { createHmac } from "node:crypto";
import { expect, type Page, test } from "@playwright/test";
import { FAKE_PAYSTACK_SECRET, FAKE_PAYSTACK_URL } from "../support/fake-paystack-config";
import { addToCart, db, onPath, ready, restock, signIn } from "./support";

/** Phase 4: Paystack payment. C-11, C-12 and C-13 from docs/flows.md, against a stand-in for Paystack. */
const PADS = "/ke/brakes/prado-150-front-brake-pads";
const DELIVERY = "/ke/checkout/delivery";
const SLOW_TEST_MS = 180_000;

/** Replaces Paystack's popup: the test presses its buttons with popup(page, "onSuccess"). */
const FAKE_POPUP = `window.PaystackPop = class { resumeTransaction(accessCode, callbacks) { window.fakePopup = { accessCode, callbacks }; } };`;

interface Attempt {
  readonly reference: string;
  readonly amount_minor: number;
  readonly status: string;
  readonly receipt: string | null;
  readonly order_status: string;
}

async function attempts(e164: string): Promise<readonly Attempt[]> {
  const { rows } = await db!.query<Attempt>(
    'select a.reference, a.amount_minor, a.status::text, a.receipt, o.status::text as order_status from payment_attempt a join "order" o on o.id = a.order_id where o.phone_number = $1 order by a.created_at',
    [e164],
  );
  return rows;
}

async function placePadsOrder(page: Page): Promise<string> {
  await page.route("https://js.paystack.co/**", (route) => route.fulfill({ contentType: "text/javascript", body: FAKE_POPUP }));
  await addToCart(page, PADS);
  const { e164 } = await signIn(page, DELIVERY);
  await ready(page);
  await page.getByRole("radio", { name: /Pickup, free/ }).check();
  await page.getByLabel("Who collects it").fill("Wanjiru Test");
  await expect(page.locator("dl")).toBeVisible();
  await page.getByRole("button", { name: "Continue to payment" }).click();
  await page.waitForURL(/\/ke\/checkout\/payment\//);
  await ready(page);
  return e164;
}

async function pressPay(page: Page): Promise<void> {
  await page.getByRole("button", { name: /^Pay KES/ }).click();
  await page.waitForFunction(() => "fakePopup" in window);
}

async function popup(page: Page, button: "onSuccess" | "onCancel"): Promise<void> {
  await page.evaluate((name) => {
    const holder = window as unknown as { fakePopup?: { callbacks: Record<string, () => void> } };
    const callback = holder.fakePopup?.callbacks[name];
    delete holder.fakePopup;
    callback?.();
  }, button);
}

async function settle(page: Page, reference: string, change: Record<string, unknown>): Promise<Record<string, unknown>> {
  return (await page.request.post(`${FAKE_PAYSTACK_URL}/test/settle`, { data: { reference, ...change } })).json();
}

async function webhook(page: Page, data: unknown, secret = FAKE_PAYSTACK_SECRET): Promise<number> {
  const body = JSON.stringify({ event: "charge.success", data });
  const signature = createHmac("sha512", secret).update(body).digest("hex");
  const response = await page.request.post("/api/paystack/webhook", { data: Buffer.from(body), headers: { "x-paystack-signature": signature, "content-type": "application/json" } });
  return response.status();
}

test.describe("payment with Paystack (Phase 4)", () => {
  test.skip(!db, "Needs DATABASE_URL (local Postgres)");
  test.setTimeout(SLOW_TEST_MS);
  test.beforeAll(restock);

  test("C-11: paid only after Paystack confirms, with the M-Pesa code saved", async ({ page }) => {
    const phone = await placePadsOrder(page);
    await pressPay(page);
    // The popup says it worked, but Paystack has not confirmed: still not paid.
    await popup(page, "onSuccess");
    await expect(page.getByRole("button", { name: "Checking your payment" })).toBeVisible();
    const [started] = await attempts(phone);
    expect(started).toMatchObject({ status: "pending", order_status: "awaiting_payment" });

    const charge = { id: Date.now(), reference: started!.reference, status: "success", amount: started!.amount_minor, currency: "KES", channel: "mobile_money", receipt_number: "SLL7K2E2E1" };
    // A forged webhook is refused.
    expect(await webhook(page, charge, "sk_test_forged")).toBe(401);
    expect((await attempts(phone))[0]).toMatchObject({ order_status: "awaiting_payment" });

    expect(await webhook(page, charge)).toBe(200);
    expect(await webhook(page, charge)).toBe(200);
    await page.waitForURL(/\/ke\/checkout\/confirmed\//);
    await expect(page.getByRole("heading", { level: 1, name: "Thank you, your order is paid" })).toBeVisible();
    await expect(page.getByText(/paid by M-Pesa, reference SLL7K2E2E1/)).toBeVisible();
    expect(await attempts(phone)).toEqual([{ ...started, status: "succeeded", receipt: "SLL7K2E2E1", order_status: "paid" }]);
  });

  test("a late webhook does not hold the customer up: Paystack is asked directly", async ({ page }) => {
    const phone = await placePadsOrder(page);
    await page.getByRole("radio", { name: /Card/ }).check();
    await pressPay(page);
    const [started] = await attempts(phone);
    await settle(page, started!.reference, { status: "success" });
    await popup(page, "onSuccess");
    await page.waitForURL(/\/ke\/checkout\/confirmed\//);
    await expect(page.getByText(/paid by card/)).toBeVisible();
  });

  test("C-12: cancelling leaves the order Awaiting payment, and the customer can retry", async ({ page }) => {
    const phone = await placePadsOrder(page);
    await pressPay(page);
    await popup(page, "onCancel");
    await expect(page.getByRole("main").getByRole("alert")).toContainText("still waiting for payment");
    expect((await attempts(phone))[0]).toMatchObject({ order_status: "awaiting_payment" });
    await pressPay(page);
    const all = await attempts(phone);
    expect(all.filter(({ status }) => status === "pending")).toHaveLength(1);
    await settle(page, all.at(-1)!.reference, { status: "success" });
    await popup(page, "onSuccess");
    await page.waitForURL(/\/ke\/checkout\/confirmed\//);
  });

  test("C-13: prices changed in the browser are ignored; the server's total is charged", async ({ page }) => {
    await addToCart(page, PADS);
    await page.evaluate(() => {
      const cart = JSON.parse(localStorage.getItem("pc4x4-cart")!);
      cart.state.lines[0].unitPriceMinor = 100;
      localStorage.setItem("pc4x4-cart", JSON.stringify(cart));
    });
    const phone = await placePadsOrder(page);
    await pressPay(page);
    const { rows } = await db!.query<{ price: number; quantity: number }>(
      'select p.price_minor as price, l.quantity from "order" o join order_line l on l.order_id = o.id join product p on p.id = l.product_id where o.phone_number = $1',
      [phone],
    );
    const [started] = await attempts(phone);
    expect(started!.amount_minor).toBe(rows[0]!.price * rows[0]!.quantity);
    const sent = await settle(page, started!.reference, {});
    expect(sent).toMatchObject({ amount: started!.amount_minor, currency: "KES", channels: ["mobile_money"] });
    // Signed up by phone, so there is no email of their own to send to Paystack.
    expect(sent.email).toMatch(/^hello\+4pc-\d+@/);
  });

  test("a price that moved after the hold is shown before anything is charged", async ({ page }) => {
    const phone = await placePadsOrder(page);
    await db!.query("update \"order\" set price_held_until = now() - interval '1 minute', total_minor = total_minor - 10000, items_minor = items_minor - 10000 where phone_number = $1", [phone]);
    await page.reload();
    await ready(page);
    await page.getByRole("button", { name: /^Pay KES/ }).click();
    await expect(page.getByRole("main").getByRole("alert")).toContainText("the total is now KES 6,500");
    expect(await attempts(phone)).toHaveLength(0);
    await expect(page.getByRole("button", { name: "Pay KES 6,500 with M-Pesa" })).toBeVisible();
  });

  test("another customer cannot open or pay the order", async ({ page, browser }) => {
    await placePadsOrder(page);
    const path = new URL(page.url()).pathname;
    const other = await (await browser.newContext()).newPage();
    await signIn(other, "/ke/account");
    await other.goto(path);
    await expect(other.getByRole("button", { name: /^Pay KES/ })).toHaveCount(0);
    await expect(other.getByText("Wanjiru Test")).toHaveCount(0);
    await other.close();
    await page.waitForURL(onPath(path));
  });
});
