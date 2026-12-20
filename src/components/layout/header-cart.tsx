"use client";

import type { ReactElement } from "react";
import { formatMoney } from "@/lib/money";
import { cartCount, cartSubtotal, useCartStore } from "@/stores/cart-store";
import { HeaderAction } from "./header-action";

/** Header cart link with the item count and subtotal from the cart store. */
export function HeaderCart({ href }: { readonly href: string }): ReactElement {
  const lines = useCartStore((state) => state.lines);
  return <HeaderAction href={href} icon="cart" caption="Cart" value={formatMoney(cartSubtotal(lines))} count={cartCount(lines)} />;
}
