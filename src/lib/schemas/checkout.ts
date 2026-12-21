import { z } from "zod";
import { MAX_LINE_QUANTITY } from "@/lib/cart";

const MAX_LINES = 50;

/** What the browser may send about the cart: product ids and quantities. Prices are always read on the server (C-13). */
export const basketSchema = z
  .array(z.object({ productId: z.uuid(), quantity: z.number().int().min(1).max(MAX_LINE_QUANTITY) }))
  .min(1, "Your cart is empty")
  .max(MAX_LINES, `An order can have up to ${MAX_LINES} different items`)
  .refine((lines) => new Set(lines.map(({ productId }) => productId)).size === lines.length, "Each product can be listed once");
export type BasketInput = z.output<typeof basketSchema>;
