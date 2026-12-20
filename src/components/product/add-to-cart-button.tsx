"use client";

import { type ReactElement, useEffect, useState } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { type CartLine, useCartStore } from "@/stores/cart-store";

interface AddToCartButtonProps extends Pick<ButtonProps, "variant" | "size" | "block" | "className" | "disabled"> {
  readonly item: Omit<CartLine, "quantity">;
  readonly quantity?: number;
  readonly label?: string;
}

/** How long the button says "Added" after a click. */
const ADDED_MESSAGE_MS = 2000;

/** Adds the item to the cart store. Plain text change for feedback: no animation. */
export function AddToCartButton({ item, quantity = 1, label = "Add to cart", variant, size = "sm", block = true, className, disabled }: AddToCartButtonProps): ReactElement {
  const add = useCartStore((state) => state.add);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), ADDED_MESSAGE_MS);
    return () => clearTimeout(timer);
  }, [added]);

  return (
    <Button
      variant={variant}
      size={size}
      block={block}
      className={className}
      disabled={disabled}
      onClick={() => {
        add(item, quantity);
        setAdded(true);
      }}
    >
      <Icon name={added ? "tick" : "cart"} size={16} strokeWidth={2.2} />
      <span aria-live="polite">{added ? "Added to cart" : label}</span>
    </Button>
  );
}
