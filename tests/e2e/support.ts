import { createHmac, randomBytes, randomUUID } from "node:crypto";
import { expect, type Page, test } from "@playwright/test";
import pg from "pg";

/** Shared by the browser tests: the database, phone sign-in and the cart. */
try {
  process.loadEnvFile(".env");
} catch {
  // No .env: rely on the environment.
}
export const db = process.env.DATABASE_URL ? new pg.Pool({ connectionString: process.env.DATABASE_URL }) : null;

const KENYA_MOBILE_DIGITS = 8;
const DECIMAL = 10;

export function onPath(path: string): (url: URL) => boolean {
  return (url) => url.pathname === path;
}

/** A fresh number per test, so locks and limits from other runs never interfere: "0798765432". */
export function newPhone(): { readonly local: string; readonly e164: string } {
  const digits = String(Math.floor(Math.random() * DECIMAL ** KENYA_MOBILE_DIGITS)).padStart(KENYA_MOBILE_DIGITS, "0");
  return { local: `07${digits}`, e164: `+2547${digits}` };
}

/** SMS codes go to the server log in development; the tests read them where only the server can. */
export async function codeFor(e164: string): Promise<string> {
  const { rows } = await db!.query<{ value: string }>("select value from verification where identifier = $1", [`phone-number-otp-${e164}`]);
  const value = rows[0]?.value;
  if (!value) throw new Error(`No code stored for ${e164}`);
  return value.split(":")[0] ?? "";
}

export async function typeCode(page: Page, code: string): Promise<void> {
  await page.getByRole("group", { name: "6-digit code" }).getByRole("textbox").first().click();
  await page.keyboard.type(code);
  await page.getByRole("button", { name: "Verify & continue" }).click();
}

export async function ready(page: Page): Promise<void> {
  await page.waitForSelector("html[data-hydrated]");
}

export async function requestCode(page: Page, local: string, next?: string): Promise<void> {
  await page.goto(`/ke/sign-in/phone${next ? `?next=${encodeURIComponent(next)}` : ""}`);
  await ready(page);
  await page.getByLabel("Phone number").fill(local);
  await page.getByRole("button", { name: "Send code" }).click();
  await page.waitForURL(onPath("/ke/sign-in/verify"));
}

/** Tests share one IP; clear the per-IP limits so many test sign-ins are not mistaken for abuse. */
export async function clearIpLimits(): Promise<void> {
  await db!.query("delete from rate_limit where key like '%:ip:%'");
}

const SESSION_HOURS = 24;
const SESSION_COOKIE = "better-auth.session_token";

/**
 * A new phone-only customer, already signed in, on page `next`. The session is written straight to
 * the database and its cookie signed as Better Auth does; signing in by SMS itself is tested in
 * accounts.spec.ts.
 */
export async function signIn(page: Page, next: string): Promise<{ readonly local: string; readonly e164: string; readonly userId: string }> {
  const phone = newPhone();
  const userId = randomUUID();
  const token = randomBytes(24).toString("hex");
  await db!.query('insert into "user" (id, name, email, phone_number, phone_number_verified, role, updated_at) values ($1, $2, $3, $4, true, $5, now())', [
    userId,
    "Customer",
    `${phone.e164.replace("+", "")}@phone.invalid`,
    phone.e164,
    "customer",
  ]);
  await db!.query("insert into session (id, token, user_id, expires_at, updated_at) values ($1, $2, $3, now() + $4 * interval '1 hour', now())", [randomUUID(), token, userId, SESSION_HOURS]);
  const signature = createHmac("sha256", process.env.BETTER_AUTH_SECRET ?? "").update(token).digest("base64");
  await page.context().addCookies([{ name: SESSION_COOKIE, value: encodeURIComponent(`${token}.${signature}`), url: test.info().project.use.baseURL, httpOnly: true, sameSite: "Lax" }]);
  await page.goto(next);
  await ready(page);
  return { ...phone, userId };
}

/** Opens a product page and puts it in the cart. */
export async function addToCart(page: Page, productPath: string, button = "Add to cart"): Promise<void> {
  await page.goto(productPath);
  await ready(page);
  await page.getByRole("main").getByRole("button", { name: button, exact: true }).first().click();
  await expect(page.getByRole("main").getByText("Added to cart").first()).toBeVisible();
}

const SAMPLE_STOCK = 20;

/** Paid test orders take stock; put it back so the next run does not find the sample items sold out. */
export async function restock(): Promise<void> {
  await db!.query("update product set stock_qty = $1 where is_sample and stock_qty < $1 and not quote_required", [SAMPLE_STOCK]);
}
