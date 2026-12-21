import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { formatMoney } from "@/lib/money";
import type { CountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { absoluteUrl } from "@/lib/site-url";
import { type OrderCharges, priceRows } from "@/lib/orders/price-rows";

/** Wording of every message to a customer. SMS is one short text; email is plain paragraphs separated by blank lines. */
export interface CustomerMessage {
  readonly sms: string;
  readonly email: { readonly subject: string; readonly text: string };
}

export interface MessageOrder extends OrderCharges {
  readonly number: string;
  readonly contactName: string | null;
  readonly countryCode: string;
  readonly trackingToken: string;
  readonly arrives?: string;
}

function hello(name: string | null): string {
  return name ? `Hi ${name.split(" ")[0]},` : "Hello,";
}

function chargesText(charges: OrderCharges): string {
  return [...priceRows(charges).map(({ label, amount }) => `${label}: ${amount}`), `Total: ${formatMoney(charges.totalMinor)}`].join("\n");
}

export function paidMessage(order: MessageOrder, amountMinor: number, receipt?: string): CustomerMessage {
  const link = absoluteUrl(paths(order.countryCode as CountryCode).track(order.trackingToken));
  const arrives = order.arrives ? ` Estimated arrival: ${order.arrives}.` : "";
  return {
    sms: `4x4 Parts Connect: we have received ${formatMoney(amountMinor)} for order ${order.number}.${arrives} Track it: ${link}`,
    email: {
      subject: `Order ${order.number} is paid`,
      text: [
        hello(order.contactName),
        `Thank you. We have received ${formatMoney(amountMinor)} for order ${order.number}${receipt ? `, payment reference ${receipt}` : ""}.${arrives}`,
        chargesText(order),
        `Track your order: ${link}`,
      ].join("\n\n"),
    },
  };
}

interface Recipient {
  readonly id: string;
  readonly phoneNumber: string | null;
  readonly email: string | null;
  readonly notifySms: boolean;
  readonly notifyEmail: boolean;
}

/** Puts a message in the outbox for the channels this customer has switched on. Call it in the transaction that makes the change. */
export async function queueMessage(db: Pick<Prisma.TransactionClient, "notification">, to: Recipient, message: CustomerMessage): Promise<void> {
  const rows = [
    ...(to.notifySms && to.phoneNumber ? [{ orderId: to.id, channel: "sms" as const, recipient: to.phoneNumber, text: message.sms }] : []),
    ...(to.notifyEmail && to.email ? [{ orderId: to.id, channel: "email" as const, recipient: to.email, subject: message.email.subject, text: message.email.text }] : []),
  ];
  if (rows.length > 0) await db.notification.createMany({ data: rows });
}
