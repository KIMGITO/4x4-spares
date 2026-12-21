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

test("product cards keep square photos and one-line buttons (D-69)", async ({ page }) => {
  await open(page, "/ke/shop");
  const cards = page.locator("article").filter({ visible: true });
  await expect(cards.first()).toBeVisible();
  const photo = cards.first().locator("a.aspect-square");
  const box = await photo.boundingBox();
  expect(box && Math.abs(box.width - box.height)).toBeLessThan(2);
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
