import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { expect, type Page, test } from "@playwright/test";
import { clearIpLimits, db, newPhone, ready } from "./support";

/** Request a part (flows.md, Request a part; screen 5). Needs the seeded database and `next dev`. */
test.skip(!db, "Needs DATABASE_URL");
test.beforeEach(clearIpLimits);

const PHOTO = "public/brand/logo-email.png";
const FORM = { make: "Toyota", model: "Prado", year: "2016", partName: "Front shocks", contactName: "Wanjiru", town: "Nakuru", country: "ke" };

async function fillIn(page: Page, partName: string, phone: string): Promise<void> {
  await page.getByLabel("Make").fill("Toyota");
  await page.getByLabel("Model").fill("Land Cruiser Prado");
  await page.getByLabel("Year").fill("2016");
  await page.getByLabel("Part name").fill(partName);
  await page.getByLabel("Full name").fill("Wanjiru Kamau");
  await page.getByLabel("WhatsApp number").fill(phone);
  await page.getByRole("button", { name: /^Town/ }).click();
  await page.getByRole("option", { name: "Nakuru" }).click();
}

test("a request with a photo is saved, and the store is told by email", async ({ page }) => {
  const { local, e164 } = newPhone();
  const partName = `Front shocks ${randomUUID()}`;
  await page.goto("/ke/request-a-part");
  await ready(page);
  await expect(page.getByRole("heading", { level: 1, name: "Can't find it? We'll source it." })).toBeVisible();
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByText("Enter the part you need")).toBeVisible();
  await fillIn(page, partName, local);
  await page.locator('input[type="file"]').setInputFiles([PHOTO, PHOTO]);
  await page.getByRole("button", { name: /^Remove/ }).first().click();
  // With Turnstile keys set, the form can be sent only once the check has finished.
  const check = page.locator('input[name="cf-turnstile-response"]');
  if ((await check.count()) > 0) await expect(check).not.toHaveValue("");
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByText("We have your request")).toBeVisible();
  const { rows } = await db!.query("select r.phone_number, r.town, count(p.id)::int as photos from part_request r left join part_request_photo p on p.request_id = r.id where r.part_name = $1 group by r.id", [partName]);
  expect(rows).toEqual([{ phone_number: e164, town: "Nakuru", photos: 1 }]);
  const email = await db!.query("select text from notification where subject like $1", [`%${partName}%`]);
  expect(email.rows[0]?.text).toContain(e164);
});

test("a script named .jpg, another site's form and a sixth request in an hour are refused", async ({ request, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  const { local } = newPhone();
  const send = async (from: string, photo?: { name: string; mimeType: string; buffer: Buffer }): Promise<{ status: number; body: { ok: boolean; message?: string; error?: string } }> => {
    const response = await request.post("/api/part-requests", { headers: { origin: from, "x-forwarded-for": "203.0.113.77" }, multipart: { ...FORM, phone: local, ...(photo ? { photos: photo } : {}) } });
    return { status: response.status(), body: await response.json() };
  };
  expect((await send("https://example.com")).status).toBe(403);
  const script = await send(origin, { name: "part.jpg", mimeType: "image/jpeg", buffer: Buffer.from("<script>alert(1)</script>") });
  expect(JSON.stringify(script.body)).toContain("is not a photo we can open");
  expect((await send(origin, { name: "part.png", mimeType: "image/png", buffer: await readFile(PHOTO) })).body.ok).toBe(true);
  for (let sent = 2; sent < 5; sent += 1) expect((await send(origin)).body.ok).toBe(true);
  const sixth = await send(origin);
  expect(sixth.body.ok).toBe(false);
  expect(JSON.stringify(sixth.body)).toContain("several requests already");
});
