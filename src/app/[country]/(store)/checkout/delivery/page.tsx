import type { Metadata } from "next";
import { type ReactElement, Suspense } from "react";
import { CheckoutLayout, NeedHelp } from "@/components/checkout/checkout-parts";
import { DeliveryForm } from "@/components/checkout/delivery-form";
import { toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { whatsappHref } from "@/lib/store-settings";
import { getAddresses, getDeliveryTowns } from "@/server/account/queries";
import { requireCustomer } from "@/server/auth/customer";
import { PLACEHOLDER_NAME } from "@/server/auth/index";
import { getPricingRules } from "@/server/pricing/load";
import { getStoreSettings } from "@/server/store-settings";

type Props = PageProps<"/[country]/checkout/delivery">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  return pageMetadata({ title: "Delivery & shipping", description: "Choose where and how your order is delivered.", path: paths(toCountryCode(country)).checkoutDelivery, noindex: true });
}

export default function DeliveryPage({ params }: Props): ReactElement {
  return (
    <CheckoutLayout step="Delivery & shipping">
      <Suspense fallback={<div className="min-h-[600px]" aria-busy="true" />}>
        <Delivery params={params} />
      </Suspense>
    </CheckoutLayout>
  );
}

async function Delivery({ params }: Pick<Props, "params">): Promise<ReactElement> {
  const country = toCountryCode((await params).country);
  const p = paths(country);
  const customer = await requireCustomer(country, p.checkoutDelivery);
  const [addresses, towns, rules, settings] = await Promise.all([getAddresses(customer.id, country), getDeliveryTowns(country), getPricingRules(country), getStoreSettings(country)]);
  // An address saved for a town that is no longer delivered to cannot be priced.
  const usable = addresses.filter(({ town }) => towns.includes(town));
  return (
    <DeliveryForm
      country={country}
      addresses={usable.map(({ id, label, town, recipientName, phoneNumber, details }) => ({ id, label, town, summary: `${recipientName}, ${phoneNumber}, ${details}` }))}
      pickups={rules.zones.filter(({ isPickup }) => isPickup).map(({ id, name, pickupPoint }) => ({ zoneId: id, name: "Pickup, free", detail: pickupPoint ?? name }))}
      towns={towns}
      contact={{ name: customer.name === PLACEHOLDER_NAME ? "" : customer.name, phone: customer.phoneNumber ?? "" }}
      priceHoldMinutes={rules.priceLockMinutes}
      cartPath={p.cart}
      shopPath={p.shop}
      help={<NeedHelp whatsappUrl={whatsappHref(settings, "Question about my order")} />}
    />
  );
}
