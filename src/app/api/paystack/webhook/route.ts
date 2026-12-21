import { z } from "zod";
import { getDb } from "@/server/db";
import { afterPayment } from "@/server/payments/after-payment";
import { toCharge } from "@/server/payments/charge";
import { confirmPayment } from "@/server/payments/confirm";
import { paystackSecret } from "@/server/payments/paystack";
import { validSignature } from "@/server/payments/signature";

const HTTP_UNAUTHORIZED = 401;
const HTTP_BAD_REQUEST = 400;

const eventSchema = z.object({ event: z.string(), data: z.looseObject({ id: z.union([z.number(), z.string()]).optional(), reference: z.string().optional() }) });

/**
 * Paystack's webhook. Nothing in the body is read before the signature is checked. Paystack repeats
 * an event until it gets a 200, so anything understood is answered 200, and an unexpected failure
 * (500) makes it try again. Repeats change nothing: see confirmPayment.
 */
export async function POST(request: Request): Promise<Response> {
  const body = await request.text();
  if (!(await validSignature(body, request.headers.get("x-paystack-signature"), paystackSecret() ?? ""))) return new Response("Invalid signature", { status: HTTP_UNAUTHORIZED });
  const event = eventSchema.safeParse(parseJson(body));
  if (!event.success) return new Response("Unreadable event", { status: HTTP_BAD_REQUEST });
  const { event: type, data } = event.data;
  const charge = type === "charge.success" ? toCharge(data) : null;
  const outcome = charge ? await confirmPayment(getDb(), charge) : "ignored";
  if (outcome === "paid") afterPayment();
  // A record of what arrived; the first outcome stays when the event is repeated.
  const key = `${type}:${data.id ?? data.reference ?? "none"}`;
  await getDb().paymentEvent.createMany({ data: [{ key, reference: data.reference, outcome }], skipDuplicates: true });
  return Response.json({ received: true });
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
