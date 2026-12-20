/**
 * SAMPLE data for local development and preview (CLAUDE.md section 11).
 * Values are the placeholders from the designs; the owner replaces them in Admin, Settings.
 * Safe to run repeatedly: rows are upserted.
 */
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma-node/client";

const SAMPLE_STORE_SETTINGS = {
  countryCode: "ke",
  storeName: "4x4 Parts Connect",
  location: "Nairobi, Kenya",
  topBarMessage: "Genuine 4x4 parts, Laptops & phones, Imported from Dubai",
  footerBlurb: "Genuine Japanese parts for 4x4s, SUVs and pickups, imported from Dubai and delivered across Kenya.",
  phoneDisplay: "+254 7XX XXX XXX",
  whatsappNumber: "254700000000",
  email: "hello@4x4partsconnect.co.ke",
  isSample: true,
} as const;

async function main(): Promise<void> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set.");
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  try {
    await db.storeSettings.upsert({
      where: { countryCode: SAMPLE_STORE_SETTINGS.countryCode },
      create: SAMPLE_STORE_SETTINGS,
      // Never overwrite settings the owner has already confirmed.
      update: {},
    });
    console.log("Seeded SAMPLE store settings for ke.");
  } finally {
    await db.$disconnect();
  }
}

// An unhandled rejection exits the process with a non-zero code, so a failed seed fails the command.
void main();
