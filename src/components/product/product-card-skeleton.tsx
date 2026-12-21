import type { ReactElement } from "react";
import { cn } from "@/lib/cn";

/**
 * Grey outline of a product card while results load: same proportions as ProductCard, so nothing
 * jumps when the results arrive. Static blocks, no shimmer (CLAUDE.md section 5).
 */
export function ProductCardSkeleton({ className }: { readonly className?: string }): ReactElement {
  return (
    <div aria-hidden className={cn("flex flex-col gap-1 rounded-sm border border-gray-200 bg-white p-2 md:gap-1.5 md:p-3", className)}>
      <div className="mb-0.5 aspect-4/3 w-full rounded-xs bg-gray-100 md:aspect-square" />
      <div className="h-3 w-1/3 rounded-xs bg-gray-100" />
      <div className="h-4 w-full rounded-xs bg-gray-100" />
      <div className="h-4 w-2/3 rounded-xs bg-gray-100" />
      <div className="hidden h-3 w-1/2 rounded-xs bg-gray-100 md:block" />
      <div className="mt-1 h-5 w-1/2 rounded-xs bg-gray-100 md:mt-2 md:h-6" />
      <div className="h-10 w-full rounded-sm bg-gray-100" />
    </div>
  );
}

/** A grid of skeleton cards, laid out like ProductGrid. */
export function ProductGridSkeleton({ count }: { readonly count: number }): ReactElement {
  return (
    <ul aria-hidden className="grid grid-cols-2 gap-2 md:gap-4 lg:grid-cols-4">
      {Array.from({ length: count }, (_, index) => (
        <li key={index} className="flex min-w-0">
          <ProductCardSkeleton className="w-full" />
        </li>
      ))}
    </ul>
  );
}
