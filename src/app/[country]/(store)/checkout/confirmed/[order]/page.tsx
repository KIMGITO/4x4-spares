import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { type ReactElement, Suspense } from "react";
import { CheckoutColumns, CheckoutLayout, NeedHelp, Panel } from "@/components/checkout/checkout-parts";
import { EmptyCartOnce } from "@/components/checkout/empty-cart-once";
import { ItemRow } from "@/components/orders/item-row";
import { PriceSummary } from "@/components/orders/price-summary";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { toCountryCode } from "@/lib/countries";
import { formatMoney } from "@/lib/money";
import { priceRows } from "@/lib/orders/price-rows";
import { type Paths, paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { whatsappHref } from "@/lib/store-settings";
import { requireCustomer } from "@/server/auth/customer";
import { arrivalText, getMyOrder, isPaid, numberOf, orderCharges, type OrderRecord } from "@/server/orders/queries";
import { getStoreSettings } from "@/server/store-settings";

type Props = PageProps<"/[country]/checkout/confirmed/[order]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country, order } = await params;
  return pageMetadata({ title: "Order confirmation", description: "Your order number and what happens next.", path: paths(toCountryCode(country)).checkoutConfirmed(order), noindex: true });
}

export default function ConfirmedPage({ params }: Props): ReactElement {
  return (
    <CheckoutLayout step="Confirm">
      <Suspense fallback={<div className="min-h-[600px]" aria-busy="true" />}>
        <Confirmation params={params} />
      </Suspense>
    </CheckoutLayout>
  );
}

async function Confirmation({ params }: Pick<Props, "params">): Promise<ReactElement> {
  const { country: code, order: orderId } = await params;
  const country = toCountryCode(code);
  const p = paths(country);
  const customer = await requireCustomer(country, p.checkoutConfirmed(orderId));
  const [order, settings] = await Promise.all([getMyOrder(customer.id, country, orderId), getStoreSettings(country)]);
  if (!order) notFound();
  if (order.status === "awaiting_payment") redirect(p.checkoutPayment(order.id));
  if (order.status !== "awaiting_quote" && !isPaid(order.status)) redirect(p.account);
  const waiting = order.status === "awaiting_quote";
  return (
    <>
      <EmptyCartOnce requestId={order.requestId} />
      <CheckoutColumns
        main={
          <>
            <Panel as="h1" title={waiting ? "We have your quote request" : "Thank you, your order is paid"}>
              <div className="flex items-start gap-3">
                <Icon name="check" size={24} className="mt-0.5 text-green-700" />
                <div className="text-body-s text-gray-700">
                  <p>
                    {waiting ? "Request" : "Order"} number <strong className="text-black-900">{numberOf(order)}</strong>
                  </p>
                  {waiting ? <p className="mt-1">Nothing has been charged.</p> : <PaidDetail order={order} />}
                </div>
              </div>
              <NextLinks order={order} paths={p} waiting={waiting} />
            </Panel>
            <Panel title="What happens next">
              <ol className="flex flex-col gap-3">
                {(waiting ? QUOTE_STEPS : paidSteps(order)).map((step, index) => (
                  <li key={step} className="flex items-start gap-3 text-body-s text-gray-700">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-red-50 text-body-s font-bold text-red-600">{index + 1}</span>
                    <span className="pt-1">{step}</span>
                  </li>
                ))}
              </ol>
            </Panel>
          </>
        }
        side={
          <>
            <Panel title={waiting ? "Your request" : "Receipt"}>
              <ul className="mb-3 divide-y divide-gray-200 border-b border-gray-200">
                {order.lines.map((line) => (
                  <li key={line.id} className="py-2.5">
                    <ItemRow
                      name={line.name}
                      imageUrl={line.imageUrl ?? "/brand/logo-colour.webp"}
                      detail={`Qty ${line.quantity}`}
                      trailing={<span className="text-body-s font-semibold whitespace-nowrap">{line.unitPriceMinor === null ? "On quote" : formatMoney(line.unitPriceMinor * line.quantity)}</span>}
                    />
                  </li>
                ))}
              </ul>
              {waiting ? <p className="text-body-s text-gray-500">The quote will list every charge and the arrival dates.</p> : <PriceSummary rows={priceRows(orderCharges(order))} totalMinor={order.totalMinor} totalLabel="Total paid" arrives={arrivalText(order)} />}
            </Panel>
            <NeedHelp whatsappUrl={whatsappHref(settings, `Question about order ${numberOf(order)}`)} />
          </>
        }
      />
    </>
  );
}

const QUOTE_STEPS = [
  "We check each item, its weight and the shipping from Dubai.",
  "We send you the full price and arrival dates by SMS, and by email if you gave one.",
  "You pay with M-Pesa or card, or decline, within 48 hours. If you do nothing, the request closes and nothing is charged.",
] as const;

function paidSteps(order: OrderRecord): readonly string[] {
  return [
    order.shipsFromDubai ? "We pack your order in Dubai and ship it to Kenya." : "We pack your order in Nairobi.",
    "We message you at every step. You can follow it from your tracking page.",
    order.isPickup ? `Collect it from ${order.town} when we tell you it is ready.` : `We deliver to ${order.town}, with nothing more to pay.`,
  ];
}

function PaidDetail({ order }: { readonly order: OrderRecord }): ReactElement {
  const payment = order.payments.find(({ status }) => status === "succeeded");
  return (
    <p className="mt-1">
      {formatMoney(order.totalMinor)} paid{payment ? ` by ${payment.channel === "mpesa" ? "M-Pesa" : "card"}` : ""}
      {payment?.receipt ? `, reference ${payment.receipt}` : ""}.
    </p>
  );
}

function NextLinks({ order, paths: p, waiting }: { readonly order: OrderRecord; readonly paths: Paths; readonly waiting: boolean }): ReactElement {
  return (
    <div className="mt-5 flex flex-wrap gap-3">
      {waiting ? null : <ButtonLink href={p.track(order.trackingToken)}>Track your order</ButtonLink>}
      <ButtonLink href={p.account} variant="outline">
        My orders
      </ButtonLink>
    </div>
  );
}
