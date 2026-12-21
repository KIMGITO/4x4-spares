import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { type ReactElement, Suspense } from "react";
import { CheckoutColumns, CheckoutLayout, NeedHelp, Panel } from "@/components/checkout/checkout-parts";
import { EmptyCartOnce } from "@/components/checkout/empty-cart-once";
import { PayPanel } from "@/components/checkout/pay-panel";
import { OrderItems } from "@/components/orders/order-items";
import { PriceSummary } from "@/components/orders/price-summary";
import { FormAlert } from "@/components/ui/notice";
import { toCountryCode } from "@/lib/countries";
import { priceRows } from "@/lib/orders/price-rows";
import { paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { whatsappHref } from "@/lib/store-settings";
import { requireCustomer } from "@/server/auth/customer";
import { arrivalText, isPaid, numberOf, orderCharges } from "@/server/orders/order-data";
import { getMyOrder } from "@/server/orders/queries";
import { paystackConfigured } from "@/server/payments/paystack";
import { PAYMENT_UNAVAILABLE } from "@/server/payments/start";
import { getStoreSettings } from "@/server/store-settings";

type Props = PageProps<"/[country]/checkout/payment/[order]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country, order } = await params;
  return pageMetadata({ title: "Payment", description: "Pay for your order with M-Pesa or card.", path: paths(toCountryCode(country)).checkoutPayment(order), noindex: true });
}

export default function PaymentPage({ params }: Props): ReactElement {
  return (
    <CheckoutLayout step="Payment">
      <Suspense fallback={<div className="min-h-[600px]" aria-busy="true" />}>
        <Payment params={params} />
      </Suspense>
    </CheckoutLayout>
  );
}

async function Payment({ params }: Pick<Props, "params">): Promise<ReactElement> {
  const { country: code, order: orderId } = await params;
  const country = toCountryCode(code);
  const p = paths(country);
  const customer = await requireCustomer(country, p.checkoutPayment(orderId));
  const [order, settings] = await Promise.all([getMyOrder(customer.id, country, orderId), getStoreSettings(country)]);
  if (!order) notFound();
  if (isPaid(order.status) || order.status === "awaiting_quote") redirect(p.checkoutConfirmed(order.id));
  if (order.status !== "awaiting_payment") redirect(p.order(order.id));
  const address = [order.contactName, order.phoneNumber, order.isPickup ? `Pickup, ${order.town}` : [order.addressDetails, order.town].filter(Boolean).join(", ")].filter(Boolean).join(", ");
  return (
    <>
      {/* The order now holds these items; it can be paid later from My orders (C-12). */}
      <EmptyCartOnce requestId={order.requestId} />
      <CheckoutColumns
        main={
          <>
            <Panel as="h1" title="Payment method">
              {paystackConfigured() ? (
                <PayPanel country={country} payable={{ kind: "order", id: order.id }} totalMinor={order.totalMinor} paidPath={p.checkoutConfirmed(order.id)} resume={order.payments.some(({ status }) => status === "pending")} />
              ) : (
                <FormAlert tone="error">{PAYMENT_UNAVAILABLE}</FormAlert>
              )}
            </Panel>
            <Panel title="Deliver to">
              <p className="text-body-s text-gray-700">{address}</p>
            </Panel>
          </>
        }
        side={
          <>
            <Panel title={`Order ${numberOf(order)}`}>
              <OrderItems items={order.lines} />
              <PriceSummary rows={priceRows(orderCharges(order))} totalMinor={order.totalMinor} arrives={arrivalText(order)} />
            </Panel>
            <NeedHelp whatsappUrl={whatsappHref(settings, `Question about order ${numberOf(order)}`)} />
          </>
        }
      />
    </>
  );
}
