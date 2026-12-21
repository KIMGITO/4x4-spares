import type { Page } from "@playwright/test";
import { FAKE_PAYSTACK_URL } from "../support/fake-paystack-config";

/** Replaces Paystack's popup: the test presses its buttons with popup(page, "onSuccess"). */
const FAKE_POPUP = `window.PaystackPop = class { resumeTransaction(accessCode, callbacks) { window.fakePopup = { accessCode, callbacks }; } };`;

export async function fakePopup(page: Page): Promise<void> {
  await page.route("https://js.paystack.co/**", (route) => route.fulfill({ contentType: "text/javascript", body: FAKE_POPUP }));
}

export async function pressPay(page: Page): Promise<void> {
  await page.getByRole("button", { name: /^Pay KES/ }).click();
  await page.waitForFunction(() => "fakePopup" in window);
}

export async function popup(page: Page, button: "onSuccess" | "onCancel"): Promise<void> {
  await page.evaluate((name) => {
    const holder = window as unknown as { fakePopup?: { callbacks: Record<string, () => void> } };
    const callback = holder.fakePopup?.callbacks[name];
    delete holder.fakePopup;
    callback?.();
  }, button);
}

export async function settle(page: Page, reference: string, change: Record<string, unknown>): Promise<Record<string, unknown>> {
  return (await page.request.post(`${FAKE_PAYSTACK_URL}/test/settle`, { data: { reference, ...change } })).json();
}
