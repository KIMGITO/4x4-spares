import type { Metadata } from "next";
import type { ReactElement } from "react";
import { CartContents } from "@/components/checkout/cart-contents";
import { CheckoutLayout, NeedHelp } from "@/components/checkout/checkout-parts";
import { toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { whatsappHref } from "@/lib/store-settings";
import { getStoreSettings } from "@/server/store-settings";

type Props = PageProps<"/[country]/cart">;

export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  return pageMetadata({ title: "Your cart", description: "Check your items before delivery and payment.", path: paths(toCountryCode(country)).cart, noindex: true });
}

/** Cart (screen 4 without its delivery and payment cards: owner, 21 Dec 2026). */
export default async function CartPage({ params }: Props): Promise<ReactElement> {
  const country = toCountryCode((await params).country);
  const p = paths(country);
  const settings = await getStoreSettings(country);
  return (
    <CheckoutLayout step="Cart">
      <CartContents country={country} shopPath={p.shop} deliveryPath={p.checkoutDelivery} help={<NeedHelp whatsappUrl={whatsappHref(settings, "Question about my cart")} />} />
    </CheckoutLayout>
  );
}
