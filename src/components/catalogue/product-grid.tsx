import type { ReactElement } from "react";
import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { ProductCard } from "@/components/product/product-card";
import { cn } from "@/lib/cn";
import type { Paths } from "@/lib/paths";
import { toProductCard } from "@/server/catalogue/card";
import type { CatalogueItem } from "@/server/catalogue/filter";

/** Card buttons alternate black, red (screens 1, 2, 7). */
const BUTTON_VARIANTS = ["secondary", "primary"] as const;

interface ProductGridProps {
  readonly items: readonly CatalogueItem[];
  readonly paths: Paths;
  /** Cards above the fold load their image first. */
  readonly priorityCount?: number;
  readonly className?: string;
}

/** Grid of product cards: 4 columns desktop, 2 mobile (CLAUDE.md section 4). Buttons alternate black and red as in the designs. */
export function ProductGrid({ items, paths, priorityCount = 0, className }: ProductGridProps): ReactElement {
  return (
    <ul className={cn("grid grid-cols-2 gap-2 md:gap-4 lg:grid-cols-4", className)}>
      {items.map((item, index) => {
        const card = toProductCard(item, paths);
        return (
          <li key={item.id} className="flex min-w-0">
            <ProductCard
              className="w-full"
              product={card}
              priority={index < priorityCount}
              action={
                <AddToCartButton
                  compact
                  variant={BUTTON_VARIANTS[index % BUTTON_VARIANTS.length]}
                  disabled={card.stock.level === "out_of_stock"}
                  label={card.quoteOnly ? "Request a quote" : undefined}
                  item={{ productId: item.id, href: card.href, name: item.name, imageUrl: card.imageUrl, unitPriceMinor: item.priceMinor }}
                />
              }
            />
          </li>
        );
      })}
    </ul>
  );
}
