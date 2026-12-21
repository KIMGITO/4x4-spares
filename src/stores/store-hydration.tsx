"use client";

import { useEffect } from "react";
import { useCartStore } from "./cart-store";
import { useCheckoutStore } from "./checkout-store";
import { useVehicleStore } from "./vehicle-store";

/**
 * Loads the saved cart and vehicle from this browser after the first render.
 * The first render matches the server HTML (empty cart, no vehicle), so React never sees a mismatch.
 */
export function StoreHydration(): null {
  useEffect(() => {
    void useCartStore.persist.rehydrate();
    void useVehicleStore.persist.rehydrate();
    void useCheckoutStore.persist.rehydrate();
    // Marks the page as interactive (used by the browser tests to know when clicks are handled).
    document.documentElement.dataset.hydrated = "true";
  }, []);
  return null;
}
