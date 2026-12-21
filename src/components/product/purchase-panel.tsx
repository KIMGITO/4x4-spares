"use client";

import { useRouter } from "next/navigation";
import { type ReactElement, useState } from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { MAX_LINE_QUANTITY } from "@/lib/cart";
import { type CartLine, useCartStore } from "@/stores/cart-store";
import { AddToCartButton } from "./add-to-cart-button";

interface PurchasePanelProps {
  readonly item: Omit<CartLine, "quantity">;
  readonly cartPath: string;
  /** Units in stock; the stepper stops there. */
  readonly stockQty: number;
  readonly quoteOnly: boolean;
}

/** Quantity, Add to cart and Buy now (screen 3). Every order is placed on the website (flows.md, Product page step 4). */
export function PurchasePanel({ item, cartPath, stockQty, quoteOnly }: PurchasePanelProps): ReactElement {
  const router = useRouter();
  const add = useCartStore((state) => state.add);
  const [quantity, setQuantity] = useState(1);
  const soldOut = stockQty <= 0;
  const max = Math.max(1, Math.min(MAX_LINE_QUANTITY, stockQty));
  return (
    // Phones: quantity and Add to cart share a row, Buy now takes the next. Wider screens: one row. Labels never wrap (D-69).
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)]">
      <QuantityStepper value={quantity} onChange={setQuantity} max={max} label={`Quantity of ${item.name}`} />
      <AddToCartButton
        item={item}
        quantity={quantity}
        size="lg"
        className="px-4 uppercase"
        disabled={soldOut}
        label={quoteOnly ? "Request a quote" : "Add to cart"}
      />
      <Button
        variant="secondary"
        size="lg"
        block
        className="col-span-2 min-w-0 px-4 uppercase sm:col-span-1"
        disabled={soldOut}
        onClick={() => {
          add(item, quantity);
          router.push(cartPath);
        }}
      >
        <Icon name="bolt" size={18} strokeWidth={2.2} />
        <span className="truncate">Buy now</span>
      </Button>
    </div>
  );
}
