"use client";

import { useRouter } from "next/navigation";
import { type ReactElement, useState } from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { type CartLine, MAX_LINE_QUANTITY, useCartStore } from "@/stores/cart-store";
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
    <div className="flex flex-wrap items-center gap-3">
      <QuantityStepper value={quantity} onChange={setQuantity} max={max} label={`Quantity of ${item.name}`} />
      <AddToCartButton
        item={item}
        quantity={quantity}
        size="lg"
        block={false}
        className="min-w-40 flex-1 uppercase"
        disabled={soldOut}
        label={quoteOnly ? "Request a quote" : "Add to cart"}
      />
      <Button
        variant="secondary"
        size="lg"
        className="min-w-40 flex-1 uppercase"
        disabled={soldOut}
        onClick={() => {
          add(item, quantity);
          router.push(cartPath);
        }}
      >
        <Icon name="bolt" size={18} strokeWidth={2.2} />
        Buy now
      </Button>
    </div>
  );
}
