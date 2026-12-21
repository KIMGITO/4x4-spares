import Image from "next/image";
import Link from "next/link";
import type { ReactElement, ReactNode } from "react";
import { Rating, type RatingSummary } from "@/components/ui/rating";
import { Badge, type BadgeProps } from "@/components/ui/tag";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/money";

export type StockLevel = "in_stock" | "low_stock" | "out_of_stock" | "quote_required";

const STOCK_TEXT_CLASS: Readonly<Record<StockLevel, string>> = {
  in_stock: "text-green-700",
  low_stock: "text-amber-700",
  out_of_stock: "text-gray-500",
  quote_required: "text-gray-700",
};

export interface ProductCardData {
  readonly href: string;
  readonly imageUrl: string;
  readonly imageAlt: string;
  /** Overline above the name: make for parts ("TOYOTA"), type for devices ("LAPTOP"). */
  readonly overline: string;
  readonly name: string;
  /** Years and part number for parts, short specs for devices. */
  readonly detail?: string;
  readonly stock: { readonly level: StockLevel; readonly text: string };
  readonly priceMinor: number;
  readonly compareAtMinor?: number | null;
  /** Quote-required items are priced by the admin after ordering, so no price is shown. */
  readonly quoteOnly?: boolean;
  readonly badge?: {
    readonly label: string;
    readonly tone: BadgeProps["tone"];
  };
  /** Approved reviews only; filled in Phase 6. Without it the card says "No reviews yet". */
  readonly rating?: RatingSummary | null;
}

interface ProductCardProps {
  readonly product: ProductCardData;
  /** The cart button, supplied by the page (the cart is a client store). */
  readonly action?: ReactNode;
  /** Wishlist toggle in the top-right corner. */
  readonly corner?: ReactNode;
  /** Above-the-fold cards load their image eagerly. */
  readonly priority?: boolean;
  readonly className?: string;
}

/**
 * Product card (style guide: Cards). Used by home, shop, vehicle, search and laptops & phones grids.
 * Square photo, so every card in a row has the same proportions on any screen (D-69); the name is
 * regular weight and two lines at most, leaving room for the rating row.
 */
export function ProductCard({ product, action, corner, priority, className }: ProductCardProps): ReactElement {
  const { href, imageUrl, imageAlt, overline, name, detail, stock, priceMinor, compareAtMinor, badge, quoteOnly, rating } = product;
  const onSale = Boolean(compareAtMinor && compareAtMinor > priceMinor);
  return (
    <article className={cn("relative flex min-w-0 flex-col gap-1.5 rounded-md border border-gray-200 bg-white p-3 md:p-3.5", className)}>
      {badge ? (
        <Badge tone={badge.tone} className="absolute top-3 left-3 z-10 md:top-3.5 md:left-3.5">
          {badge.label}
        </Badge>
      ) : null}
      {corner ? <div className="absolute top-3 right-3 z-10">{corner}</div> : null}
      {/* Duplicate link to the same page: kept out of the tab order and the accessibility tree; the name link below is the real one. */}
      <Link href={href} className="relative mb-1 block aspect-square w-full" tabIndex={-1} aria-hidden>
        <Image
          src={imageUrl}
          alt={imageAlt}
          fill
          sizes="(min-width: 1024px) 280px, (min-width: 768px) 33vw, 50vw"
          className="object-contain p-2"
          priority={priority}
        />
      </Link>
      <p className="truncate text-tag font-bold tracking-[0.06em] text-gray-500 uppercase">{overline}</p>
      <h3 className="line-clamp-2 min-h-10 text-body-s font-normal text-black-900">
        <Link href={href} className="hover:text-red-600">
          {name}
        </Link>
      </h3>
      {detail ? <p className="hidden truncate text-label text-gray-500 md:block">{detail}</p> : null}
      <Rating rating={rating} />
      <p className={cn("truncate text-label font-semibold", STOCK_TEXT_CLASS[stock.level])}>{stock.text}</p>
      <p className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-1">
        <span className={cn("font-display font-extrabold whitespace-nowrap", quoteOnly ? "text-body" : "text-price")}>
          {quoteOnly ? "Price on quote" : formatMoney(priceMinor)}
        </span>
        {onSale && compareAtMinor && !quoteOnly ? (
          <s className="text-label whitespace-nowrap text-gray-500">
            <span className="sr-only">Was </span>
            {formatMoney(compareAtMinor)}
          </s>
        ) : null}
      </p>
      {action}
    </article>
  );
}
