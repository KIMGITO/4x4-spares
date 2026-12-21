import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { MAX_LINE_QUANTITY } from "@/lib/cart";

/**
 * The cart, kept in this browser so visitors can shop without an account (flows.md, Customer flows).
 * Prices here are for display only: checkout recalculates every amount on the server (CLAUDE.md section 9).
 */
export interface CartLine {
  readonly productId: string;
  readonly href: string;
  readonly name: string;
  readonly imageUrl: string;
  readonly unitPriceMinor: number;
  readonly quantity: number;
}

interface CartState {
  readonly lines: readonly CartLine[];
  readonly add: (line: Omit<CartLine, "quantity">, quantity?: number) => void;
  readonly setQuantity: (productId: string, quantity: number) => void;
  readonly remove: (productId: string) => void;
  /** Takes over the server's current name, photo and price; quantities stay. */
  readonly sync: (current: readonly Omit<CartLine, "quantity">[]) => void;
  readonly clear: () => void;
}

function clampQuantity(quantity: number): number {
  return Math.min(MAX_LINE_QUANTITY, Math.max(1, Math.floor(quantity)));
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (line, quantity = 1) =>
        set((state) => {
          const existing = state.lines.find((l) => l.productId === line.productId);
          if (!existing) return { lines: [...state.lines, { ...line, quantity: clampQuantity(quantity) }] };
          return {
            lines: state.lines.map((l) => (l.productId === line.productId ? { ...l, ...line, quantity: clampQuantity(l.quantity + quantity) } : l)),
          };
        }),
      setQuantity: (productId, quantity) =>
        set((state) => ({ lines: state.lines.map((l) => (l.productId === productId ? { ...l, quantity: clampQuantity(quantity) } : l)) })),
      remove: (productId) => set((state) => ({ lines: state.lines.filter((l) => l.productId !== productId) })),
      sync: (current) =>
        set((state) => ({ lines: state.lines.map((l) => ({ ...l, ...current.find(({ productId }) => productId === l.productId) })) })),
      clear: () => set({ lines: [] }),
    }),
    {
      name: "pc4x4-cart",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);

export function cartCount(lines: readonly CartLine[]): number {
  return lines.reduce((total, line) => total + line.quantity, 0);
}

export function cartSubtotal(lines: readonly CartLine[]): number {
  return lines.reduce((total, line) => total + line.unitPriceMinor * line.quantity, 0);
}
