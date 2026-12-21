import "server-only";
import type { CountryCode } from "@/lib/countries";
import { type PayableRef, payableRefSchema } from "@/lib/orders/payable-ref";
import { getCustomer } from "@/server/auth/customer";
import { getDb } from "@/server/db";

/** The order this visitor may pay, or null: their own when signed in, or the one behind a quote link (security check). */
export async function payableOrderId(country: CountryCode, input: unknown): Promise<string | null> {
  const ref = payableRefSchema.safeParse(input);
  if (!ref.success) return null;
  const where = await ownershipOf(ref.data);
  if (!where) return null;
  const order = await getDb().order.findFirst({ where: { ...where, countryCode: country }, select: { id: true } });
  return order?.id ?? null;
}

async function ownershipOf(ref: PayableRef) {
  if (ref.kind === "quote") return { quote: { token: ref.token } };
  const customer = await getCustomer();
  return customer ? { id: ref.id, userId: customer.id } : null;
}
