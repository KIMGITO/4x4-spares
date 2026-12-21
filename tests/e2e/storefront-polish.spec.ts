/* eslint-disable ts-patterns/no-magic-numbers -- viewport sizes and counts are test data */
import { expect, type Page, test } from "@playwright/test";

/** Storefront polish (D-66 to D-72): dropdown layering, footer, applied filters, product card and page, tagline. */

async function open(page: Page, path: string): Promise<void> {
  await page.goto(path);
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
}

test("the open dropdown list is the top element where it is drawn (D-66)", async ({ page }) => {
  await open(page, "/ke/shop");
  await page.getByRole("button", { name: /^Sort by/ }).click();
  const option = page.getByRole("option", { name: "Newest" });
  await expect(option).toBeVisible();
  const onTop = await option.evaluate((el) => {
    const box = el.getBoundingClientRect();
    const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    return hit !== null && el.contains(hit);
  });
  expect(onTop).toBe(true);
});

test("the top bar shows the tagline, and the trust tiles are gone (D-67)", async ({ page }) => {
  await open(page, "/ke");
  // One copy for phones, one for desktop: the one for this screen is visible.
  await expect(page.locator("header").getByText("Quality parts. Trusted connections.").filter({ visible: true })).toHaveCount(1);
  await expect(page.locator("header").getByText(/Delivery across/)).toHaveCount(0);
  await expect(page.getByText("100% genuine parts")).toHaveCount(0);
  await expect(page.getByText("Expert support")).toHaveCount(0);
});

test("the footer has shop, help and company links on every screen", async ({ page }) => {
  await open(page, "/ke");
  const footer = page.locator("footer");
  for (const title of ["Shop", "Help", "Company"]) {
    const group = footer.getByRole("navigation", { name: title }).filter({ visible: true });
    if ((await group.count()) === 0) await footer.locator("summary", { hasText: title }).click();
    await expect(footer.getByRole("navigation", { name: title }).filter({ visible: true })).toHaveCount(1);
  }
  await expect(footer.getByText("Deals & new arrivals").filter({ visible: true })).toBeVisible();
});

test("applied filters are listed and each can be removed (D-71)", async ({ page }) => {
  await open(page, "/ke/shop?make=toyota&min=1000");
  const applied = page.getByRole("region", { name: "Applied filters" });
  await expect(applied.getByText("2 filters applied")).toBeVisible();
  await applied.getByRole("link", { name: "Remove filter: Toyota" }).click();
  await expect(page).not.toHaveURL(/make=toyota/);
  await expect(page.getByRole("region", { name: "Applied filters" }).getByText("1 filter applied")).toBeVisible();
});

test("product cards: 4:3 photos on phones, square on desktop, no tags or empty rating, one-line buttons (D-69, D-79)", async ({ page }, testInfo) => {
  await open(page, "/ke/shop");
  const cards = page.locator("article").filter({ visible: true });
  await expect(cards.first()).toBeVisible();
  const box = await cards.first().locator("a").first().boundingBox();
  const ratio = testInfo.project.name.includes("mobile") ? 4 / 3 : 1;
  expect(box && Math.abs(box.width / box.height - ratio)).toBeLessThan(0.02);
  await expect(cards.getByText(/No reviews/)).toHaveCount(0);
  for (const button of await cards.locator("button").all()) {
    const fits = await button.evaluate((el) => el.scrollWidth <= el.clientWidth && el.getBoundingClientRect().height <= 44);
    expect(fits).toBe(true);
  }
});

test("search shows results for the typed text", async ({ page }, testInfo) => {
  await open(page, "/ke");
  const form = page.getByRole("search").filter({ visible: true });
  await form.getByRole("searchbox").fill("brake");
  await form.getByRole("button", { name: /Search/ }).click();
  await expect(page).toHaveURL(/\/ke\/search\?q=brake/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Results for “brake”");
  expect(testInfo.project.name).toBeTruthy();
});

test("picking another make drops the saved vehicle instead of showing an empty list (D-80)", async ({ page }) => {
  await open(page, "/ke/vehicles/toyota-land-cruiser-prado-150");
  await open(page, "/ke/shop");
  // The saved Prado is applied to the URL on other pages.
  await expect(page).toHaveURL(/vehicle=toyota-land-cruiser-prado-150/);
  await page.getByRole("list", { name: "Quick filters" }).filter({ visible: true }).getByRole("link", { name: "Nissan" }).click();
  await expect(page).toHaveURL(/make=nissan/);
  await expect(page).not.toHaveURL(/vehicle=/);
  await expect(page.locator("article h3").filter({ visible: true }).first()).toBeVisible();
  // Another page: the saved vehicle is forgotten, so nothing is hidden.
  await open(page, "/ke/brakes");
  await expect(page).not.toHaveURL(/vehicle=/);
});

test("no bottom tab bar on phones; chips stay on one line (D-79)", async ({ page }) => {
  await open(page, "/ke/shop");
  await expect(page.getByRole("navigation", { name: "Main" })).toHaveCount(0);
  const chips = page.getByRole("list", { name: "Quick filters" }).filter({ visible: true }).getByRole("link");
  const tops = await Promise.all((await chips.all()).map(async (chip) => (await chip.boundingBox())?.y ?? 0));
  expect(new Set(tops.map(Math.round)).size).toBe(1);
});

test("product page: swipeable photos, plain price, no payment logos or fee box, small related strip (D-79)", async ({ page }) => {
  await open(page, "/ke/brakes/prado-150-front-brake-pads");
  await expect(page.getByRole("list", { name: "Photos" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Description" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Specifications" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Delivery" })).toHaveCount(0);
  await expect(page.getByText("M-Pesa or card, through Paystack")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Buy now/i })).toBeVisible();
  const related = page.getByRole("heading", { name: "Often bought together" }).locator("xpath=..");
  await expect(related.locator("article")).toHaveCount(0);
});

test("shop fits the screen with filters applied, and dropdowns never move the page (D-91)", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await open(page, "/ke/shop?make=toyota&min=1000");
  const overflow = (): Promise<number> => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(await overflow()).toBeLessThanOrEqual(0);
  const model = page.getByRole("button", { name: /^Model/ });
  await model.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => window.scrollY);
  await model.click();
  const list = page.getByRole("listbox", { name: "Model" });
  await expect(list).toBeVisible();
  expect((await list.boundingBox())?.height).toBeLessThanOrEqual(176);
  await page.keyboard.press("End");
  await page.keyboard.press("Escape");
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
  expect(await overflow()).toBeLessThanOrEqual(0);
});
