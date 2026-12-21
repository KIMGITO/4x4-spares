import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { type ReactElement, Suspense } from "react";
import { NeedHelp, Panel } from "@/components/checkout/checkout-parts";
import { DetailList, OrderTracking } from "@/components/orders/order-tracking";
import { PriceSummary } from "@/components/orders/price-summary";
import { UpdateToggles } from "@/components/orders/update-toggles";
import { ButtonLink } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { toCountryCode } from "@/lib/countries";
import { CHANNEL_LABELS } from "@/lib/orders/payment";
import { priceRows } from "@/lib/orders/price-rows";
import { orderAction } from "@/lib/orders/order-status-view";
import { paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site-url";
import { whatsappHref } from "@/lib/store-settings";
import { requireCustomer } from "@/server/auth/customer";
import { isPaid, orderCharges } from "@/server/orders/order-data";
import { getMyOrder, type OrderRecord } from "@/server/orders/queries";
import { getTimelineContext } from "@/server/orders/timeline-context";
import { toPublicTracking } from "@/server/orders/tracking";
import { getStoreSettings } from "@/server/store-settings";

type Props = PageProps<"/[country]/account/orders/[order]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country, order } = await params;
  return pageMetadata({ title: "Your order", description: "Track your order and see what you paid.", path: paths(toCountryCode(country)).order(order), noindex: true });
}

export default function OrderPage({ params }: Props): ReactElement {
  return (
    <Suspense fallback={<div className="min-h-[700px]" aria-busy="true" />}>
      <Order params={params} />
    </Suspense>
  );
}

function addressText(order: OrderRecord): string {
  return [order.addressDetails, order.landmark, order.town].filter(Boolean).join(", ");
}

/** One order in My account: tracking plus charges, payment and address. */
async function Order({ params }: Pick<Props, "params">): Promise<ReactElement> {
  const { country: code, order: orderId } = await params;
  const country = toCountryCode(code);
  const p = paths(country);
  const customer = await requireCustomer(country, p.order(orderId));
  const [order, context, settings] = await Promise.all([getMyOrder(customer.id, country, orderId), getTimelineContext(country), getStoreSettings(country)]);
  if (!order) notFound();
  const tracking = toPublicTracking(order, context);
  const action = orderAction(order, p, new Date());
  const payment = order.payments.find(({ status }) => status === "succeeded");
  const contact = [
    { label: order.isPickup ? "Collected by" : "Received by", value: order.contactName },
    { label: "Phone", value: order.phoneNumber },
    { label: order.isPickup ? "Pickup point" : "Address", value: addressText(order) },
    { label: "Payment", value: payment ? [CHANNEL_LABELS[payment.channel], payment.receipt].filter(Boolean).join(", ") : null },
  ].flatMap(({ label, value }) => (value ? [{ label, value }] : []));
  return (
    <>
      <nav aria-label="Breadcrumb" className="text-body-s text-gray-500">
        <Link href={p.account} className="hover:text-red-600">
          My orders
        </Link>{" "}
        <span aria-hidden>›</span>{" "}
        <span aria-current="page" className="font-semibold text-black-900">
          {tracking.number}
        </span>
      </nav>
      <OrderTracking
        tracking={tracking}
        action={action ? <ButtonLink href={action.href}>{action.label}</ButtonLink> : undefined}
        main={
          <>
            {order.totalMinor > 0 ? (
              <Panel title={isPaid(order.status) ? "What you paid" : "Price"}>
                <PriceSummary rows={priceRows(orderCharges(order))} totalMinor={order.totalMinor} totalLabel={isPaid(order.status) ? "Total paid" : "Total"} />
              </Panel>
            ) : null}
            <Panel title="Delivery and payment">
              <DetailList rows={contact} />
            </Panel>
          </>
        }
        side={
          <>
            {isPaid(order.status) ? (
              <Panel title="Share tracking">
                <p className="mb-3 text-body-s text-gray-500">Anyone with this link sees the progress, your first name and town only.</p>
                <CopyButton text={absoluteUrl(p.track(order.trackingToken))} label="Copy tracking link" />
              </Panel>
            ) : null}
            <Panel title="Get updates">
              <p className="mb-3 text-body-s text-gray-500">We message you at every step.</p>
              <UpdateToggles orderId={order.id} initial={{ sms: order.notifySms, email: order.notifyEmail }} hasEmail={order.email !== null} />
            </Panel>
            <NeedHelp whatsappUrl={whatsappHref(settings, `Question about order ${tracking.number}`)} lead="Ask us about this order." />
          </>
        }
      />
    </>
  );
}
