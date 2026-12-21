import "server-only";
import type { CountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import type { BasketInput } from "@/lib/schemas/checkout";
import { NO_IMAGE_URL } from "@/server/catalogue/card";
import { getDb } from "@/server/db";
import type { PriceLine } from "@/server/pricing/price";

export interface BasketLine extends PriceLine {
  readonly name: string;
  readonly sku: string;
  readonly href: string;
  readonly imageUrl: string;
}

export interface Basket {
  readonly lines: readonly BasketLine[];
  /** Products that were removed, hidden or are not sold in this country since they were added. */
  readonly missing: readonly string[];
}

/** Current price, stock and weight of the cart's products, straight from the database (not the page cache). */
export async function loadBasket(country: CountryCode, input: BasketInput): Promise<Basket> {
  const rows = await getDb().product.findMany({
    where: { id: { in: input.map(({ productId }) => productId) }, hidden: false, countries: { has: country } },
    include: { category: { include: { parent: { select: { slug: true } } } }, images: { orderBy: { sortOrder: "asc" }, take: 1 } },
  });
  const byId = new Map(rows.map((row) => [row.id, row]));
  const lines = input.flatMap(({ productId, quantity }): readonly BasketLine[] => {
    const row = byId.get(productId);
    if (!row) return [];
    return [
      {
        productId,
        quantity,
        categoryId: row.categoryId,
        unitPriceMinor: row.priceMinor,
        stockLocation: row.stockLocation,
        stockQty: row.stockQty,
        quoteRequired: row.quoteRequired,
        parcel: { weightGrams: row.weightGrams, lengthMm: row.lengthMm, widthMm: row.widthMm, heightMm: row.heightMm },
        name: row.name,
        sku: row.sku,
        href: paths(country).product((row.category.parent ?? row.category).slug, row.slug),
        imageUrl: row.images[0]?.url ?? NO_IMAGE_URL,
      },
    ];
  });
  return { lines, missing: input.map(({ productId }) => productId).filter((id) => !byId.has(id)) };
}
