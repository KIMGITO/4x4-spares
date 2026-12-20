/**
 * SAMPLE data for local development and preview (CLAUDE.md section 11).
 * Values are the placeholders from the designs; the owner replaces them in Admin.
 * Safe to run repeatedly: rows are upserted and existing rows are never overwritten.
 */
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma-node/client";
import {
  MINOR_PER_SHILLING,
  SAMPLE_CATEGORIES,
  SAMPLE_DUTY_RATES,
  SAMPLE_HOLIDAYS,
  SAMPLE_METHODS,
  SAMPLE_PRODUCTS,
  SAMPLE_SHIPPING_SETTINGS,
  SAMPLE_VEHICLES,
  SAMPLE_ZONES,
  RETIRED_SAMPLE_SLUGS,
  type SampleProduct,
} from "./sample-data";

const COUNTRY = "ke";

const SAMPLE_STORE_SETTINGS = {
  countryCode: COUNTRY,
  storeName: "4x4 Parts Connect",
  location: "Nairobi, Kenya",
  topBarMessage: "Genuine 4x4 parts, Laptops & phones, Imported from Dubai",
  tagline: "Quality parts. Trusted connections.",
  footerBlurb: "Genuine and aftermarket parts for 4x4s, SUVs and pickups, sourced in Dubai and delivered across Kenya.",
  phoneDisplay: "+254 7XX XXX XXX",
  whatsappNumber: "254700000000",
  email: "hello@4x4partsconnect.co.ke",
  isSample: true,
} as const;

/** OEM number reduced to lowercase letters and digits, as stored for search. Same rule as src/lib/search.ts. */
function oemSearchKey(oem: string): string {
  // Keeps letters and digits only: "04465-60320" -> "0446560320"; spaces, dashes and dots are dropped.
  // https://regex101.com/?regex=%5B%5Ea-z0-9%5D&testString=04465-60320
  return oem.toLowerCase().replace(/[^a-z0-9]/g, "");
}

async function seedShipping(db: PrismaClient): Promise<Map<string, string>> {
  await db.shippingSettings.upsert({ where: { countryCode: COUNTRY }, create: SAMPLE_SHIPPING_SETTINGS, update: {} });
  await Promise.all(
    SAMPLE_METHODS.map((method) =>
      db.shippingMethod.upsert({
        where: { countryCode_code: { countryCode: COUNTRY, code: method.code } },
        create: { countryCode: COUNTRY, ...method },
        update: {},
      }),
    ),
  );
  if ((await db.deliveryZone.count({ where: { countryCode: COUNTRY } })) === 0) {
    await db.deliveryZone.createMany({ data: SAMPLE_ZONES.map((zone) => ({ countryCode: COUNTRY, ...zone, towns: [...zone.towns] })) });
  }
  await db.holiday.createMany({
    data: SAMPLE_HOLIDAYS.map(([date, name]) => ({ countryCode: COUNTRY, date: new Date(`${date}T00:00:00Z`), name })),
    skipDuplicates: true,
  });
  const dutyRows = await Promise.all(
    SAMPLE_DUTY_RATES.map(async ({ key, ...rate }) => {
      const existing = await db.dutyRate.findFirst({ where: { countryCode: COUNTRY, name: rate.name } });
      const row = existing ?? (await db.dutyRate.create({ data: { countryCode: COUNTRY, ...rate } }));
      return [key, row.id] as const;
    }),
  );
  return new Map(dutyRows);
}

async function seedCatalogue(db: PrismaClient, dutyIds: Map<string, string>): Promise<void> {
  // Top-level categories first, so sub-categories can point at their parent.
  const upsertCategories = async (rows: typeof SAMPLE_CATEGORIES, parentIds: Map<string, string>): Promise<Map<string, string>> =>
    new Map(
      await Promise.all(
        rows.map(async ({ parent, duty, ...category }) => {
          const row = await db.category.upsert({
            where: { slug: category.slug },
            create: { ...category, parentId: parent ? parentIds.get(parent) : undefined, dutyRateId: duty ? dutyIds.get(duty) : undefined },
            update: {},
          });
          return [category.slug, row.id] as const;
        }),
      ),
    );
  const topIds = await upsertCategories(SAMPLE_CATEGORIES.filter((c) => !c.parent), new Map());
  const subIds = await upsertCategories(SAMPLE_CATEGORIES.filter((c) => c.parent), topIds);
  const categoryIds = new Map([...topIds, ...subIds]);

  const vehicleIds = new Map(
    await Promise.all(
      SAMPLE_VEHICLES.map(async (vehicle) => {
        const row = await db.vehicle.upsert({ where: { slug: vehicle.slug }, create: { ...vehicle, chassisCodes: [...vehicle.chassisCodes] }, update: {} });
        return [vehicle.slug, row.id] as const;
      }),
    ),
  );

  await Promise.all(
    SAMPLE_PRODUCTS.map((product) =>
      db.product.upsert({ where: { slug: product.slug }, create: productCreate(product, categoryIds, vehicleIds), update: {} }),
    ),
  );
}

function productCreate(product: SampleProduct, categoryIds: Map<string, string>, vehicleIds: Map<string, string>) {
  const categoryId = categoryIds.get(product.category);
  if (!categoryId) throw new Error(`Unknown sample category ${product.category}`);
  const [weightGrams, lengthMm, widthMm, heightMm] = product.parcel ?? [];
  return {
    slug: product.slug,
    kind: product.kind,
    categoryId,
    brand: product.brand,
    name: product.name,
    summary: product.summary,
    description: product.description,
    sku: product.sku,
    oemNumber: product.oemNumber,
    oemSearch: product.oemNumber ? oemSearchKey(product.oemNumber) : undefined,
    priceMinor: product.price * MINOR_PER_SHILLING,
    compareAtMinor: product.compareAt ? product.compareAt * MINOR_PER_SHILLING : undefined,
    unitLabel: product.unitLabel,
    condition: product.condition,
    deviceType: product.deviceType,
    ramGb: product.ramGb,
    storageGb: product.storageGb,
    warrantyMonths: product.warrantyMonths,
    label: product.label,
    stockLocation: product.stockLocation,
    stockQty: product.stockQty,
    weightGrams,
    lengthMm,
    widthMm,
    heightMm,
    quoteRequired: product.quoteRequired ?? false,
    featured: product.featured ?? false,
    sortOrder: product.sortOrder,
    isSample: true,
    images: {
      create: product.images.map((image, index) => ({
        ...image,
        alt: index === 0 ? product.name : `${product.name}, photo ${index + 1}`,
        sortOrder: index,
      })),
    },
    specs: { create: product.specs.map(([label, value], index) => ({ label, value, sortOrder: index })) },
    fitments: {
      create: (product.fits ?? []).map(([vehicle, yearFrom, yearTo]) => {
        const vehicleId = vehicleIds.get(vehicle);
        if (!vehicleId) throw new Error(`Unknown sample vehicle ${vehicle}`);
        return { vehicleId, yearFrom, yearTo };
      }),
    },
  };
}

async function main(): Promise<void> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set.");
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  try {
    // Never overwrite settings the owner has already confirmed.
    await db.storeSettings.upsert({ where: { countryCode: COUNTRY }, create: SAMPLE_STORE_SETTINGS, update: {} });
    // Rows still marked SAMPLE get the owner's newer copy decisions (D-57, D-59); confirmed rows are left alone.
    const { tagline, footerBlurb } = SAMPLE_STORE_SETTINGS;
    await db.storeSettings.updateMany({ where: { countryCode: COUNTRY, isSample: true }, data: { tagline, footerBlurb } });
    await db.product.deleteMany({ where: { slug: { in: [...RETIRED_SAMPLE_SLUGS] } } });
    const dutyIds = await seedShipping(db);
    await seedCatalogue(db, dutyIds);
    console.log(`Seeded SAMPLE store settings, shipping settings and ${SAMPLE_PRODUCTS.length} products for ${COUNTRY}.`);
  } finally {
    await db.$disconnect();
  }
}

// An unhandled rejection exits the process with a non-zero code, so a failed seed fails the command.
void main();
