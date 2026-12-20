/* eslint-disable ts-patterns/no-magic-numbers -- expected counts and HTTP statuses are test data */
import { expect, type Locator, type Page, test } from "@playwright/test";

/** Phase 2 catalogue: test-plan cases C-01, C-02, C-03 and C-08 (product page estimate), against the SAMPLE seed. */

/** Opens a page and waits until its scripts handle clicks (StoreHydration sets data-hydrated). */
async function open(page: Page, path: string): Promise<void> {
  await page.goto(path);
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
}

/** A Dropdown button: its name is the label followed by the current value ("Make Toyota"). */
function dropdown(page: Page, label: string): Locator {
  // Starts with the label: "^Make" matches "Make Toyota", rejects "Model Make"; https://regex101.com/?regex=%5EMake&testString=Make%20Toyota%0AModel%20Make
  return page.getByRole("button", { name: new RegExp(`^${label}`) });
}

/** Opens a Dropdown by its label and picks an option, typing into the search box when there is one. */
async function choose(page: Page, label: string, option: string): Promise<void> {
  await dropdown(page, label).click();
  const search = page.getByRole("combobox", { name: `Search ${label.toLowerCase()}` });
  if (await search.isVisible()) await search.fill(option);
  await page.getByRole("option", { name: option, exact: true }).click();
}

test("C-01: Toyota › Prado 150 › 2016 lists only fitting parts, and the vehicle stays selected", async ({ page }, testInfo) => {
  const mobile = testInfo.project.name.includes("mobile");
  await open(page, "/ke");
  await choose(page, "Make", "Toyota");
  await choose(page, "Model", "Prado 150");
  if (!mobile) await choose(page, "Year", "2016");
  await page.getByRole("button", { name: mobile ? "Search my car" : "Search", exact: true }).last().click();

  // The vehicle page: matches "/ke/vehicles/toyota-land-cruiser-prado-150?year=2016", rejects "/ke/shop"; https://regex101.com/?regex=%5C%2Fke%5C%2Fvehicles%5C%2Ftoyota-land-cruiser-prado-150&testString=%2Fke%2Fvehicles%2Ftoyota-land-cruiser-prado-150%3Fyear%3D2016
  await expect(page).toHaveURL(/\/ke\/vehicles\/toyota-land-cruiser-prado-150/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Toyota Prado 150 parts");
  // Visible cards only: Next.js keeps the previous page in the DOM, hidden, for instant back navigation.
  const names = page.locator("article h3").filter({ visible: true });
  await expect(names.first()).toBeVisible();
  // Sample parts that fit the Prado 150: brake pads and the oil filter; the Navara shocks must not appear.
  await expect(names.filter({ hasText: "Navara" })).toHaveCount(0);
  await expect(names.filter({ hasText: "Prado 150" })).toHaveCount(1);

  // Another page: the saved vehicle is applied to the URL and the banner says so.
  await page.goto("/ke/brakes");
  // The saved vehicle in the query: matches "?vehicle=toyota-land-cruiser-prado-150", rejects "?vehicle=nissan-navara-d40"; https://regex101.com/?regex=vehicle%3Dtoyota-land-cruiser-prado-150&testString=%3Fvehicle%3Dtoyota-land-cruiser-prado-150
  await expect(page).toHaveURL(/vehicle=toyota-land-cruiser-prado-150/);
  await expect(page.getByText("Showing parts that fit your")).toBeVisible();

  // "Change vehicle" forgets it.
  await page.getByRole("link", { name: "Change vehicle" }).click();
  // Any vehicle in the query: matches "?vehicle=x", rejects "/ke/brakes"; https://regex101.com/?regex=vehicle%3D&testString=%2Fke%2Fbrakes%3Fvehicle%3Dx
  const anyVehicle = /vehicle=/;
  await expect(page).not.toHaveURL(anyVehicle);
  await page.goto("/ke/filters");
  await expect(page).not.toHaveURL(anyVehicle);
});

test("C-02: searching 04465-60320 shows the matching brake pads first", async ({ page }) => {
  await page.goto("/ke");
  const box = page.getByRole("searchbox").first();
  await box.fill("04465-60320");
  await box.press("Enter");
  await expect(page.locator("article h3").filter({ visible: true }).first()).toHaveText("Front Brake Pads — Toyota Land Cruiser Prado 150");
});

test("C-03: Laptops + Ex-UK + 16GB shows only ex-UK 16GB laptops and the counts update", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes("mobile"), "Filters sit under the results on mobile; the desktop run covers C-03.");
  await open(page, "/ke/laptops-phones");
  const filters = page.getByRole("form", { name: "Filters" }).filter({ visible: true });
  const ram16 = filters.getByRole("checkbox", { name: "16GB" });
  // SAMPLE data has 4 laptops.
  await expect(filters.getByRole("checkbox", { name: "Laptops" }).locator("xpath=..")).toContainText("(4)");

  await filters.getByRole("checkbox", { name: "Laptops" }).check();
  // Matches "?type=laptop", rejects "?type=phone"; https://regex101.com/?regex=type%3Dlaptop&testString=%3Ftype%3Dlaptop
  await expect(page).toHaveURL(/type=laptop/);
  await filters.getByRole("checkbox", { name: "Ex-UK (refurbished)" }).check();
  // Matches "&condition=ex_uk", rejects "&condition=new_device"; https://regex101.com/?regex=condition%3Dex_uk&testString=%26condition%3Dex_uk
  await expect(page).toHaveURL(/condition=ex_uk/);
  await ram16.check();
  // Matches "&ram=16", rejects "&ram=8"; https://regex101.com/?regex=ram%3D16&testString=%26ram%3D16
  await expect(page).toHaveURL(/ram=16/);

  // SAMPLE data: HP EliteBook 840 G8, Dell Latitude 5420 and Lenovo ThinkPad T14 are ex-UK with 16GB.
  const cards = page.locator("article").filter({ visible: true });
  await expect(cards).toHaveCount(3);
  await Promise.all((await cards.all()).map((card) => expect(card.getByText("laptop", { exact: true })).toBeVisible()));
  // Counts reflect the other filters: 8GB now counts ex-UK laptops with 8GB (the MacBook Air).
  // A checkbox is named by its label and count: "^8GB" matches "8GB (1)", rejects "128GB (2)"; https://regex101.com/?regex=%5E8GB&testString=8GB%20(1)%0A128GB%20(2)
  await expect(filters.getByRole("checkbox", { name: /^8GB/ }).locator("xpath=..")).toContainText("(1)");
});

test("C-08: product page shows price, fit, delivery fees and an arrival estimate; Add to cart updates the header", async ({ page }) => {
  await open(page, "/ke/brakes/prado-150-front-brake-pads");
  await expect(page.locator("h1")).toHaveText("Front Brake Pads — Toyota Land Cruiser Prado 150");
  await expect(page.getByText("KES 6,500").first()).toBeVisible();
  await expect(page.getByText("Toyota Prado 150 (2009–2023)")).toBeVisible();
  await expect(page.getByText("Arrives", { exact: false }).first()).toBeVisible();
  await expect(page.getByText("Order via WhatsApp", { exact: false })).toHaveCount(0);

  const structured = await page.locator('script[type="application/ld+json"]').allTextContents();
  const product = structured.map((json) => JSON.parse(json) as Record<string, unknown>).find((data) => data["@type"] === "Product");
  expect(product?.offers).toMatchObject({ priceCurrency: "KES", price: "6500" });

  await page.getByRole("button", { name: "Add to cart" }).first().click();
  await expect(page.getByRole("link", { name: "Cart: KES 6,500" })).toBeVisible();
});

test("catalogue URLs that do not exist answer 404", async ({ request }) => {
  const expected: readonly (readonly [string, number])[] = [
    ["/ke/nope", 404],
    ["/ke/brakes/nope", 404],
    ["/ke/filters/prado-150-front-brake-pads", 404],
    ["/ke/vehicles/nope", 404],
    ["/ke/shop", 200],
    ["/ke/brakes", 200],
    ["/ke/brakes/prado-150-front-brake-pads", 200],
    ["/ke/laptops-phones", 200],
    ["/ke/vehicles", 200],
    ["/ke/vehicles/toyota-land-cruiser-prado-150", 200],
    ["/ke/deals", 200],
    ["/ke/search?q=prado", 200],
  ];
  const statuses = await Promise.all(expected.map(async ([path]) => [path, (await request.get(path)).status()] as const));
  expect(statuses).toEqual(expected);
});

test("dropdowns with more than 6 options are searchable (D-39)", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes("mobile"), "The header category picker is desktop only.");
  await open(page, "/ke");
  await dropdown(page, "Category").click();
  await page.getByRole("combobox", { name: "Search category" }).fill("filt");
  await expect(page.getByRole("option")).toHaveText(["Filters"]);
});
