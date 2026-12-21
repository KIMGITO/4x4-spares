"use client";

import { type ReactElement, useTransition } from "react";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import { useAccount } from "./account-provider";

interface WishlistButtonProps {
  readonly productId: string;
  readonly productName: string;
  /** "icon" on cards; "labelled" (heart + Save) on the product page. */
  readonly variant?: "icon" | "labelled";
  readonly className?: string;
}

/** Heart that saves a product to the wishlist (D-77). Filled red when saved. */
export function WishlistButton({ productId, productName, variant = "icon", className }: WishlistButtonProps): ReactElement {
  const { isSaved, toggleSaved } = useAccount();
  const [pending, startTransition] = useTransition();
  const saved = isSaved(productId);
  const label = saved ? `Remove ${productName} from your wishlist` : `Save ${productName} to your wishlist`;
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={label}
      title={saved ? "Saved to wishlist" : "Save to wishlist"}
      disabled={pending}
      onClick={() => startTransition(() => toggleSaved(productId))}
      className={cn(
        "flex items-center justify-center gap-2 rounded-sm transition-colors duration-150 disabled:opacity-60",
        variant === "icon"
          ? "size-9 border border-gray-200 bg-white hover:border-black-900"
          : "h-11 border-[1.5px] border-gray-300 bg-white px-4 text-body-s font-bold hover:border-black-900",
        saved ? "text-red-600" : "text-black-900",
        className,
      )}
    >
      <Icon name="heart" size={18} className={saved ? "fill-red-600" : undefined} />
      {variant === "labelled" ? <span>{saved ? "Saved" : "Save"}</span> : null}
    </button>
  );
}
