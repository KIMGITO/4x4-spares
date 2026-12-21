import type { ReactElement } from "react";
import { cn } from "@/lib/cn";

/**
 * Grey outline of a product card while results load: same proportions as ProductCard, so nothing
 * jumps when the results arrive. Static blocks, no shimmer (CLAUDE.md section 5).
 */
export function ProductCardSkeleton({ className }: { readonly className?: string }): ReactElement {
  return (
    <div aria-hidden className={cn("flex flex-col gap-1.5 rounded-md border border-gray-200 bg-white p-3 md:p-3.5", className)}>
      <div className="mb-1 aspect-square w-full rounded-sm bg-gray-100" />
      <div className="h-3 w-1/3 rounded-xs bg-gray-100" />
      <div className="h-4 w-full rounded-xs bg-gray-100" />
      <div className="h-4 w-2/3 rounded-xs bg-gray-100" />
      <div className="h-3 w-1/2 rounded-xs bg-gray-100" />
      <div className="mt-2 h-6 w-1/2 rounded-xs bg-gray-100" />
      <div className="h-10 w-full rounded-sm bg-gray-100" />
    </div>
  );
}

/** A grid of skeleton cards, laid out like ProductGrid. */
export function ProductGridSkeleton({ count }: { readonly count: number }): ReactElement {
  return (
    <ul aria-hidden className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
      {Array.from({ length: count }, (_, index) => (
        <li key={index} className="flex min-w-0">
          <ProductCardSkeleton className="w-full" />
        </li>
      ))}
    </ul>
  );
}
