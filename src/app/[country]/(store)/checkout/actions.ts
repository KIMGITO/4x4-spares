"use server";

import { redirect } from "next/navigation";
import { type ActionResult, fail } from "@/lib/action-result";
import { toCountryCode } from "@/lib/countries";
import type { CartView, DeliveryViewResult } from "@/lib/orders/checkout-view";
import { paths } from "@/lib/paths";
import { basketSchema, placeOrderSchema, priceRequestSchema } from "@/lib/schemas/checkout";
import { requireCustomer } from "@/server/auth/customer";
import { getCartView, getDeliveryView } from "@/server/orders/delivery-view";
import { placeOrder } from "@/server/orders/place";

/** Current names, prices and stock for the cart page. Public: it returns only what the shop pages show. */
export async function refreshCart(country: string, input: unknown): Promise<CartView | null> {
  const basket = basketSchema.safeParse(input);
  return basket.success ? getCartView(toCountryCode(country), basket.data) : null;
}

/** Shipping methods, charges and dates for a town or pickup point (C-08, C-09). */
export async function priceDelivery(country: string, input: unknown): Promise<DeliveryViewResult> {
  const request = priceRequestSchema.safeParse(input);
  if (!request.success) return { ok: false, error: "Go back to your cart and try again." };
  const { basket, destination, methodCode } = request.data;
  const view = await getDeliveryView(toCountryCode(country), basket, destination, methodCode);
  return view ? { ok: true, view } : { ok: false, error: "We do not deliver there yet. Choose another town or pickup." };
}

/** Places the order, then goes to payment, or to the confirmation for a quote request (C-10). */
export async function submitOrder(country: string, input: unknown): Promise<ActionResult> {
  const code = toCountryCode(country);
  const p = paths(code);
  const customer = await requireCustomer(code, p.checkoutDelivery);
  const parsed = placeOrderSchema.safeParse(input);
  if (!parsed.success) return fail("Check your cart and delivery details, then try again.");
  const result = await placeOrder(customer, code, parsed.data);
  if (!result.ok) return fail(result.error);
  redirect(result.mode === "pay" ? p.checkoutPayment(result.orderId) : p.checkoutConfirmed(result.orderId));
}
