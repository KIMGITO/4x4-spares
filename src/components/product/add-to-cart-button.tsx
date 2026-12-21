"use client";

import { type ReactElement, useEffect, useState } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import { type CartLine, useCartStore } from "@/stores/cart-store";

interface AddToCartButtonProps extends Pick<ButtonProps, "variant" | "size" | "block" | "className" | "disabled"> {
  readonly item: Omit<CartLine, "quantity">;
  readonly quantity?: number;
  readonly label?: string;
  /** Narrow product-card button: smaller text and no icon on phones, so the label never wraps or spills (D-69). */
  readonly compact?: boolean;
}

/** How long the button says "Added" after a click. */
const ADDED_MESSAGE_MS = 2000;

/** Adds the item to the cart store. Plain text change for feedback: no animation. */
export function AddToCartButton({
  item,
  quantity = 1,
  label = "Add to cart",
  variant,
  size = "sm",
  block = true,
  className,
  disabled,
  compact,
}: AddToCartButtonProps): ReactElement {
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
      className={cn("min-w-0", compact && "px-2 text-label sm:px-4 sm:text-body-s", className)}
      disabled={disabled}
      onClick={() => {
        add(item, quantity);
        setAdded(true);
      }}
    >
      <Icon name={added ? "tick" : "cart"} size={16} strokeWidth={2.2} className={cn("shrink-0", compact && "hidden sm:block")} />
      <span aria-live="polite" className="truncate">
        {added ? (compact ? "Added" : "Added to cart") : label}
      </span>
    </Button>
  );
}
