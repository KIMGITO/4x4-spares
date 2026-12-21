import { PrismaPg } from "@prisma/adapter-pg";
import type { Prisma, PrismaClient as AppPrismaClient } from "@/generated/prisma/client";
import { PrismaClient } from "@/generated/prisma-node/client";

/** Database tests need DATABASE_URL (local Postgres or CI); they are skipped without it. */
try {
  process.loadEnvFile(".env");
} catch {
  // No .env: rely on the environment (CI).
}
const url = process.env.DATABASE_URL;

/**
 * Typed as the app's client so server functions accept it: both are generated from the same
 * schema (D-33) and differ only in how they load the query engine.
 */
export const testDb = url ? (new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) }) as unknown as AppPrismaClient) : null;

/** Database round trips can be slow while other suites start up. */
export const DB_TIMEOUT_MS = 30_000;

/** A Dubai order for one item of KES 1,000 with no other charges; override what the test is about. */
export function testOrder(data: Partial<Prisma.OrderUncheckedCreateInput> & Pick<Prisma.OrderUncheckedCreateInput, "status" | "trackingToken">): Prisma.OrderUncheckedCreateInput {
  return {
    requestId: crypto.randomUUID(),
    countryCode: "ke",
    shipsFromDubai: true,
    contactName: "Test Customer",
    phoneNumber: "+254700000000",
    zoneName: "Countrywide",
    town: "Nakuru",
    itemsMinor: 100_000,
    totalMinor: 100_000,
    ...data,
  };
}
