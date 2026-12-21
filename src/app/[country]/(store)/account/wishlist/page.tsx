import type { Metadata } from "next";
import { type ReactElement, Suspense } from "react";
import { AccountHeading, EmptyState } from "@/components/account/account-heading";
import { ProductGrid } from "@/components/catalogue/product-grid";
import { ButtonLink } from "@/components/ui/button";
import { toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { requireCustomer } from "@/server/auth/customer";
import { getWishlistItems } from "@/server/account/queries";

type Props = PageProps<"/[country]/account/wishlist">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  return pageMetadata({ title: "Wishlist", description: "Products you saved for later.", path: paths(toCountryCode(country)).wishlist, noindex: true });
}

const LEAD = "Products you saved with the heart.";

/** Wishlist (D-77). */
export default function WishlistPage({ params }: Props): ReactElement {
  return (
    <Suspense fallback={<AccountHeading title="Wishlist" lead={LEAD} />}>
      <Wishlist params={params} />
    </Suspense>
  );
}

async function Wishlist({ params }: Pick<Props, "params">): Promise<ReactElement> {
  const country = toCountryCode((await params).country);
  const p = paths(country);
  const customer = await requireCustomer(country, p.wishlist);
  const items = await getWishlistItems(customer.id, country);
  return (
    <>
      <AccountHeading title="Wishlist" lead={LEAD} />
      {items.length === 0 ? (
        <EmptyState title="Nothing saved yet" action={<ButtonLink href={p.shop}>Shop parts</ButtonLink>}>
          Tap the heart on any product to keep it here for later.
        </EmptyState>
      ) : (
        <ProductGrid items={items} paths={p} />
      )}
    </>
  );
}
