import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/**
 * Remembers which order this browser just placed, so the confirmation page empties the cart once,
 * and opening an old confirmation later does not empty a new cart.
 */
interface CheckoutState {
  readonly placedRequestId: string | null;
  readonly setPlaced: (requestId: string | null) => void;
}

export const useCheckoutStore = create<CheckoutState>()(
  persist((set) => ({ placedRequestId: null, setPlaced: (placedRequestId) => set({ placedRequestId }) }), {
    name: "pc4x4-checkout",
    storage: createJSONStorage(() => localStorage),
    skipHydration: true,
  }),
);
