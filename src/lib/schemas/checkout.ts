import { z } from "zod";
import { MAX_LINE_QUANTITY } from "@/lib/cart";
import { addressSchema } from "./account";

const MAX_LINES = 50;

/** What the browser may send about the cart: product ids and quantities. Prices are always read on the server (C-13). */
export const basketSchema = z
  .array(z.object({ productId: z.uuid(), quantity: z.number().int().min(1).max(MAX_LINE_QUANTITY) }))
  .min(1, "Your cart is empty")
  .max(MAX_LINES, `An order can have up to ${MAX_LINES} different items`)
  .refine((lines) => new Set(lines.map(({ productId }) => productId)).size === lines.length, "Each product can be listed once");
export type BasketInput = z.output<typeof basketSchema>;

const newAddress = addressSchema.pick({ recipientName: true, phone: true, town: true, details: true, landmark: true });

/** Where the order goes: a saved address, a new one, or a pickup point. The delivery form and the server share it. */
export const deliverySchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("saved"), addressId: z.uuid("Choose an address") }),
  newAddress.extend({ kind: z.literal("new") }),
  newAddress.pick({ recipientName: true, phone: true }).extend({ kind: z.literal("pickup"), zoneId: z.uuid("Choose a pickup point") }),
]);
export type DeliveryInput = z.input<typeof deliverySchema>;
export type Delivery = z.output<typeof deliverySchema>;

const DUBAI_METHODS = ["air_express", "air_economy", "sea_freight"] as const;
const methodCode = z.enum(DUBAI_METHODS).optional();

/** Asked again whenever the town or shipping method changes. */
export const priceRequestSchema = z.object({
  basket: basketSchema,
  destination: z.discriminatedUnion("kind", [z.object({ kind: z.literal("town"), town: z.string().min(1) }), z.object({ kind: z.literal("pickup"), zoneId: z.uuid() })]),
  methodCode,
});
export type PriceRequest = z.input<typeof priceRequestSchema>;

export const placeOrderSchema = z.object({
  /** New for each visit to the delivery step: a double click gives one order. */
  requestId: z.uuid(),
  basket: basketSchema,
  delivery: deliverySchema,
  methodCode,
  /** The total on the customer's screen; the order is refused when the server gets another one. Null for a quote request. */
  shownTotalMinor: z.number().int().nullable(),
});
export type PlaceOrderInput = z.input<typeof placeOrderSchema>;
