"use client";

import { useEffect } from "react";
import { useCartStore } from "@/stores/cart-store";
import { useCheckoutStore } from "@/stores/checkout-store";
import { useHydrated } from "@/stores/use-hydrated";

/** Empties the cart after the order this browser just placed; does nothing when an old confirmation is opened. */
export function EmptyCartOnce({ requestId }: { readonly requestId: string }): null {
  const cartReady = useHydrated(useCartStore);
  const checkoutReady = useHydrated(useCheckoutStore);
  useEffect(() => {
    const { placedRequestId, setPlaced } = useCheckoutStore.getState();
    if (!cartReady || !checkoutReady || placedRequestId !== requestId) return;
    useCartStore.getState().clear();
    setPlaced(null);
  }, [cartReady, checkoutReady, requestId]);
  return null;
}
