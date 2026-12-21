import type { ProductCardData, StockLevel } from "@/components/product/product-card";
import type { Paths } from "@/lib/paths";
import type { CatalogueItem } from "./filter";

/** Fallback picture when a product has no photo yet. */
export const NO_IMAGE_URL = "/brand/logo-colour.webp";

export function stockLevel(item: Pick<CatalogueItem, "stockQty" | "lowStockAt" | "quoteRequired">): StockLevel {
  if (item.quoteRequired) return "quote_required";
  if (item.stockQty <= 0) return "out_of_stock";
  return item.stockQty <= item.lowStockAt ? "low_stock" : "in_stock";
}

/** Stock line under the name, e.g. "In stock, ships in 24h" or "In stock, 6-month warranty". */
export function stockText(item: Pick<CatalogueItem, "kind" | "stockQty" | "lowStockAt" | "quoteRequired" | "warrantyMonths" | "stockLocation">): string {
  const level = stockLevel(item);
  if (level === "quote_required") return "Priced by quote after you order";
  if (level === "out_of_stock") return "Out of stock, ask for a quote";
  if (item.kind === "device" && item.warrantyMonths) return `In stock, ${item.warrantyMonths}-month warranty`;
  return item.stockLocation === "nairobi" ? "In stock, ships in 24h" : "In stock in Dubai";
}

/** Years the part fits ("2009–2023"), from the first vehicle listed. */
function fitYears(item: CatalogueItem): string | null {
  const fit = item.fits[0];
  return fit ? `${fit.yearFrom}–${fit.yearTo}` : null;
}

/** Card detail line: parts show years and part number (or engines); devices show their short specs. */
export function cardDetail(item: CatalogueItem): string | undefined {
  if (item.kind === "device") return item.summary ?? undefined;
  const parts = [item.summary ?? fitYears(item), item.summary ? null : item.oemNumber].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : undefined;
}

export function productHref(item: Pick<CatalogueItem, "slug" | "rootCategory">, paths: Paths): string {
  return paths.product(item.rootCategory.slug, item.slug);
}

export function toProductCard(item: CatalogueItem, paths: Paths): ProductCardData {
  return {
    href: productHref(item, paths),
    imageUrl: item.image?.url ?? NO_IMAGE_URL,
    imageAlt: item.image?.alt ?? item.name,
    overline: item.kind === "device" ? (item.deviceType ?? "device") : item.brand,
    name: item.name,
    detail: cardDetail(item),
    stock: { level: stockLevel(item), text: stockText(item) },
    priceMinor: item.priceMinor,
    compareAtMinor: item.compareAtMinor,
    quoteOnly: item.quoteRequired,
  };
}
