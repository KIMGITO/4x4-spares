import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { CountryCode } from "@/lib/countries";
import { createDb } from "../db";
import type { RouteIndexData } from "@/lib/route-index";
import type { CatalogueItem } from "./filter";

/** Revalidated with updateTag(CATALOGUE_TAG) whenever an admin saves a product, category or vehicle. */
export const CATALOGUE_TAG = "catalogue";

type Kind = CatalogueItem["kind"];

const ITEM_SELECT = {
  id: true,
  slug: true,
  kind: true,
  name: true,
  brand: true,
  summary: true,
  oemNumber: true,
  oemSearch: true,
  priceMinor: true,
  compareAtMinor: true,
  condition: true,
  deviceType: true,
  ramGb: true,
  storageGb: true,
  warrantyMonths: true,
  label: true,
  stockLocation: true,
  stockQty: true,
  lowStockAt: true,
  quoteRequired: true,
  featured: true,
  sortOrder: true,
  createdAt: true,
  category: { select: { slug: true, name: true, parent: { select: { slug: true, name: true } } } },
  images: { select: { url: true, alt: true, width: true, height: true }, orderBy: { sortOrder: "asc" }, take: 1 },
  fitments: { select: { yearFrom: true, yearTo: true, vehicle: { select: { slug: true, make: true, model: true, sortOrder: true } } } },
} as const;

/** Every visible product of a kind sold in the country, ready for filter.ts. */
export async function getCatalogue(country: CountryCode, kind: Kind): Promise<readonly CatalogueItem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOGUE_TAG);
  const rows = await createDb().product.findMany({
    where: { kind, hidden: false, countries: { has: country } },
    select: ITEM_SELECT,
  });
  return rows.map((row) => {
    const root = row.category.parent ?? row.category;
    return {
      id: row.id,
      slug: row.slug,
      kind: row.kind,
      name: row.name,
      brand: row.brand,
      summary: row.summary,
      oemNumber: row.oemNumber,
      oemSearch: row.oemSearch,
      priceMinor: row.priceMinor,
      compareAtMinor: row.compareAtMinor,
      condition: row.condition,
      deviceType: row.deviceType,
      ramGb: row.ramGb,
      storageGb: row.storageGb,
      warrantyMonths: row.warrantyMonths,
      label: row.label,
      stockLocation: row.stockLocation,
      stockQty: row.stockQty,
      lowStockAt: row.lowStockAt,
      quoteRequired: row.quoteRequired,
      featured: row.featured,
      sortOrder: row.sortOrder,
      createdAtMs: row.createdAt.getTime(),
      categorySlugs: row.category.parent ? [row.category.slug, row.category.parent.slug] : [row.category.slug],
      rootCategory: { slug: root.slug, name: root.name },
      category: { slug: row.category.slug, name: row.category.name },
      image: row.images[0] ?? null,
      fits: [...row.fitments]
        .sort((a, b) => a.vehicle.sortOrder - b.vehicle.sortOrder)
        .map((fit) => ({ vehicleSlug: fit.vehicle.slug, make: fit.vehicle.make, model: fit.vehicle.model, yearFrom: fit.yearFrom, yearTo: fit.yearTo })),
    };
  });
}

export interface CategoryInfo {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly kind: Kind;
  readonly imageUrl: string | null;
  readonly showInNav: boolean;
  readonly parentSlug: string | null;
  readonly seoTitle: string | null;
  readonly seoDescription: string | null;
}

export async function getCategories(): Promise<readonly CategoryInfo[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOGUE_TAG);
  const rows = await createDb().category.findMany({ orderBy: { sortOrder: "asc" }, include: { parent: { select: { slug: true } } } });
  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    kind: row.kind,
    imageUrl: row.imageUrl,
    showInNav: row.showInNav,
    parentSlug: row.parent?.slug ?? null,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
  }));
}

export interface VehicleInfo {
  readonly slug: string;
  readonly make: string;
  readonly family: string;
  readonly model: string;
  readonly yearFrom: number;
  readonly yearTo: number;
  readonly chassisCodes: readonly string[];
  readonly featured: boolean;
  readonly intro: string | null;
}

export async function getVehicles(): Promise<readonly VehicleInfo[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOGUE_TAG);
  const rows = await createDb().vehicle.findMany({ orderBy: { sortOrder: "asc" } });
  return rows.map((row) => ({
    slug: row.slug,
    make: row.make,
    family: row.family,
    model: row.model,
    yearFrom: row.yearFrom,
    yearTo: row.yearTo,
    chassisCodes: row.chassisCodes,
    featured: row.featured,
    intro: row.intro,
  }));
}

export interface ProductDetail {
  readonly id: string;
  readonly slug: string;
  readonly kind: Kind;
  readonly name: string;
  readonly brand: string;
  readonly description: string;
  readonly sku: string;
  readonly oemNumber: string | null;
  readonly priceMinor: number;
  readonly compareAtMinor: number | null;
  readonly unitLabel: string | null;
  readonly condition: string;
  readonly warrantyMonths: number | null;
  readonly stockLocation: "nairobi" | "dubai";
  readonly stockQty: number;
  readonly lowStockAt: number;
  readonly quoteRequired: boolean;
  readonly parcel: { readonly weightGrams: number | null; readonly lengthMm: number | null; readonly widthMm: number | null; readonly heightMm: number | null };
  readonly categoryId: string;
  readonly category: { readonly slug: string; readonly name: string };
  readonly rootCategory: { readonly slug: string; readonly name: string };
  readonly seoTitle: string | null;
  readonly seoDescription: string | null;
  readonly updatedAtIso: string;
  readonly images: readonly { readonly url: string; readonly alt: string; readonly width: number; readonly height: number }[];
  readonly specs: readonly { readonly label: string; readonly value: string }[];
  readonly fits: readonly { readonly vehicleSlug: string; readonly make: string; readonly model: string; readonly yearFrom: number; readonly yearTo: number }[];
}

/** One visible product by its slug, or null. The caller checks the category in the URL matches. */
export async function getProduct(country: CountryCode, slug: string): Promise<ProductDetail | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOGUE_TAG);
  const row = await createDb().product.findFirst({
    where: { slug, hidden: false, countries: { has: country } },
    include: {
      category: { include: { parent: true } },
      images: { orderBy: { sortOrder: "asc" } },
      specs: { orderBy: { sortOrder: "asc" } },
      fitments: { include: { vehicle: true } },
    },
  });
  if (!row) return null;
  const root = row.category.parent ?? row.category;
  return {
    id: row.id,
    slug: row.slug,
    kind: row.kind,
    name: row.name,
    brand: row.brand,
    description: row.description,
    sku: row.sku,
    oemNumber: row.oemNumber,
    priceMinor: row.priceMinor,
    compareAtMinor: row.compareAtMinor,
    unitLabel: row.unitLabel,
    condition: row.condition,
    warrantyMonths: row.warrantyMonths,
    stockLocation: row.stockLocation,
    stockQty: row.stockQty,
    lowStockAt: row.lowStockAt,
    quoteRequired: row.quoteRequired,
    parcel: { weightGrams: row.weightGrams, lengthMm: row.lengthMm, widthMm: row.widthMm, heightMm: row.heightMm },
    categoryId: row.categoryId,
    category: { slug: row.category.slug, name: row.category.name },
    rootCategory: { slug: root.slug, name: root.name },
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    updatedAtIso: row.updatedAt.toISOString(),
    images: row.images.map((image) => ({ url: image.url, alt: image.alt, width: image.width, height: image.height })),
    specs: row.specs.map((spec) => ({ label: spec.label, value: spec.value })),
    fits: [...row.fitments]
      .sort((a, b) => a.vehicle.sortOrder - b.vehicle.sortOrder)
      .map((fit) => ({ vehicleSlug: fit.vehicle.slug, make: fit.vehicle.make, model: fit.vehicle.model, yearFrom: fit.yearFrom, yearTo: fit.yearTo })),
  };
}

/** Every catalogue URL that exists, for the proxy's 404 check (src/lib/route-index.ts). */
export async function getRouteIndexData(): Promise<RouteIndexData> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOGUE_TAG);
  const db = createDb();
  const [categories, products, vehicles] = await Promise.all([
    db.category.findMany({ select: { slug: true } }),
    db.product.findMany({ where: { hidden: false }, select: { slug: true, category: { select: { slug: true, parent: { select: { slug: true } } } } } }),
    db.vehicle.findMany({ select: { slug: true } }),
  ]);
  return {
    categories: categories.map((c) => c.slug),
    products: products.map((p) => `${(p.category.parent ?? p.category).slug}/${p.slug}`),
    vehicles: vehicles.map((v) => v.slug),
  };
}
