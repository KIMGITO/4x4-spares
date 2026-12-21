import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { type ReactElement, Suspense } from "react";
import { NeedHelp } from "@/components/checkout/checkout-parts";
import { OrderTracking } from "@/components/orders/order-tracking";
import { Container } from "@/components/ui/layout";
import { toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { whatsappHref } from "@/lib/store-settings";
import { getOrderByTrackingToken } from "@/server/orders/queries";
import { getTimelineContext } from "@/server/orders/timeline-context";
import { toPublicTracking } from "@/server/orders/tracking";
import { getStoreSettings } from "@/server/store-settings";

type Props = PageProps<"/[country]/track/[token]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  // The link is private: the token stays out of the canonical address.
  return { ...pageMetadata({ title: "Track your order", description: "Where your order is and when it arrives.", path: paths(toCountryCode(country)).home, noindex: true }), referrer: "no-referrer" };
}

/** Tracking link from the SMS or email: no sign-in, first name and town only (C-18). */
export default function TrackPage({ params }: Props): ReactElement {
  return (
    <Container className="py-6 md:py-8">
      <Suspense fallback={<div className="min-h-[700px]" aria-busy="true" />}>
        <Track params={params} />
      </Suspense>
    </Container>
  );
}

async function Track({ params }: Pick<Props, "params">): Promise<ReactElement> {
  await connection();
  const { country: code, token } = await params;
  const country = toCountryCode(code);
  const [order, context, settings] = await Promise.all([getOrderByTrackingToken(country, token), getTimelineContext(country), getStoreSettings(country)]);
  if (!order) notFound();
  const tracking = toPublicTracking(order, context);
  return <OrderTracking tracking={tracking} side={<NeedHelp whatsappUrl={whatsappHref(settings, `Question about order ${tracking.number}`)} lead="Ask us about this order." />} />;
}
