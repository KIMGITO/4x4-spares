/* eslint-disable ts-patterns/no-magic-numbers -- quantities and SAMPLE prices are test data */
import { expect, type Page, test } from "@playwright/test";
import { addToCart, db, onPath, ready, restock, signIn } from "./support";

/**
 * Phase 4: cart, delivery and shipping (screens 4 and 12). C-07 to C-10 from docs/flows.md.
 * Uses the SAMPLE catalogue: brake pads are Nairobi stock, spark plugs and shocks ship from Dubai,
 * the used engine is quote required.
 */
const PADS = "/ke/brakes/prado-150-front-brake-pads";
const PLUGS = "/ke/engine-parts/forester-iridium-spark-plugs-4";
const SHOCKS = "/ke/suspension/navara-d40-front-shock-absorbers-pair";
const ENGINE = "/ke/engine-parts/prado-120-1kd-engine-used";
const DELIVERY = "/ke/checkout/delivery";
const SLOW_TEST_MS = 180_000;

async function charge(page: Page, label: string | RegExp): Promise<string> {
  const row = page.getByRole("main").locator("dl > div").filter({ has: page.locator("dt", { hasText: label }) });
  return (await row.locator("dd").innerText()).trim();
}

function shillings(text: string): number {
  return Number(text.replace("KES", "").replaceAll(",", "").trim());
}

async function chooseTown(page: Page, town: string): Promise<void> {
  await page.getByRole("combobox", { name: "Town / city" }).or(page.getByRole("button", { name: "Town / city" })).first().click();
  await page.getByRole("option", { name: town, exact: true }).click();
}

test.describe("cart, delivery and shipping (Phase 4)", () => {
  test.skip(!db, "Needs DATABASE_URL (local Postgres)");
  test.setTimeout(SLOW_TEST_MS);
  test.beforeAll(restock);

  test("cart: quantities, remove, and sign-in at checkout keeps the cart", async ({ page }) => {
    await addToCart(page, PADS);
    await page.goto("/ke/cart");
    await ready(page);
    await expect(page.getByRole("heading", { level: 1, name: "Your cart (1 item)" })).toBeVisible();
    await page.getByRole("button", { name: "One more" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Your cart (2 items)" })).toBeVisible();
    await page.getByRole("link", { name: "Continue to delivery" }).click();
    await page.waitForURL(onPath("/ke/sign-in"));
    await signIn(page, DELIVERY);
    await expect(page.getByRole("main").getByText("Order summary")).toBeVisible();
    await page.goto("/ke/cart");
    await expect(page.getByRole("heading", { level: 1, name: "Your cart (2 items)" })).toBeVisible();
    await page.getByRole("button", { name: /^Remove Front Brake Pads/ }).click();
    await expect(page.getByText("Your cart is empty")).toBeVisible();
  });

  test("C-07: Nairobi stock with pickup: total is the item price, delivery FREE", async ({ page }) => {
    await addToCart(page, PADS);
    await signIn(page, DELIVERY);
    await ready(page);
    await page.getByRole("radio", { name: /Pickup, free/ }).check();
    await expect(page.locator("dl")).toContainText("Pickup");
    expect(await charge(page, "Pickup")).toBe("FREE");
    expect(await charge(page, /^Total$/)).toBe(await charge(page, /^Items/));
    await expect(page.locator("dl")).not.toContainText("Import duty");
    await expect(page.getByRole("button", { name: "Continue to payment" })).toBeEnabled();
  });

  test("C-08, C-09: every charge is shown, and sea freight changes the price and dates", async ({ page }) => {
    await addToCart(page, PLUGS);
    await signIn(page, DELIVERY);
    await ready(page);
    await chooseTown(page, "Nakuru");
    await expect(page.locator("dl")).toContainText("Air economy shipping");
    const labels = [/^Items/, /shipping/, /Import duty & VAT/, /Clearing & handling/, /Delivery to Nakuru/];
    const amounts = await Promise.all(labels.map(async (label) => shillings(await charge(page, label))));
    const total = shillings(await charge(page, /^Total$/));
    expect(total).toBe(amounts.reduce((sum, amount) => sum + amount, 0));
    await expect(page.locator("dl")).toContainText("chargeable weight");
    const arrival = await page.getByText(/^Estimated arrival/).innerText();

    await page.getByRole("radio", { name: /Sea freight/ }).check();
    await expect(page.locator("dl")).toContainText("Sea freight shipping");
    expect(shillings(await charge(page, /^Total$/))).not.toBe(total);
    expect(await page.getByText(/^Estimated arrival/).innerText()).not.toBe(arrival);
  });

  test("C-10: a quote item sends the order unpaid as Awaiting quote", async ({ page }) => {
    await addToCart(page, PADS);
    await addToCart(page, ENGINE, "Request a quote");
    const { e164 } = await signIn(page, DELIVERY);
    await ready(page);
    await chooseTown(page, "Nakuru");
    await expect(page.getByText("This order needs a quote")).toBeVisible();
    await page.getByLabel("Who receives it").fill("Wanjiru Test");
    await page.getByLabel("Estate, street and house").fill("Section 58, near Naivas");
    await page.getByRole("button", { name: "Send quote request" }).click();
    await page.waitForURL(/\/ke\/checkout\/confirmed\//);
    await expect(page.getByRole("heading", { level: 1, name: "We have your quote request" })).toBeVisible();
    await expect(page.getByText("Nothing has been charged.")).toBeVisible();
    const { rows } = await db!.query("select status, total_minor, (select count(*)::int from payment_attempt a where a.order_id = o.id) as payments from \"order\" o where phone_number = $1", [e164]);
    expect(rows).toEqual([{ status: "awaiting_quote", total_minor: 0, payments: 0 }]);
    await page.goto("/ke/cart");
    await expect(page.getByText("Your cart is empty")).toBeVisible();
  });

  test("a form with missing details is explained field by field", async ({ page }) => {
    await addToCart(page, SHOCKS);
    await signIn(page, DELIVERY);
    await ready(page);
    await chooseTown(page, "Nairobi");
    await expect(page.locator("dl")).toBeVisible();
    await page.getByRole("button", { name: "Continue to payment" }).click();
    await expect(page.getByText("Enter your name")).toBeVisible();
    await expect(page.getByText("Enter the estate, street and house")).toBeVisible();
  });
});
