// @vitest-environment node
import { PrismaPg } from "@prisma/adapter-pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@/generated/prisma-node/client";

/**
 * A-12: "Staff tries to delete an audit entry → not possible for any role".
 * Enforced in the database itself (trigger in the init migration), so it holds even
 * for the app's own database user. Needs DATABASE_URL (local Postgres); skipped otherwise.
 */
try {
  process.loadEnvFile(".env");
} catch {
  // No .env: rely on the environment (CI).
}
const url = process.env.DATABASE_URL;
const db = url ? new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) }) : null;

/** Database round trips can be slow while other suites start up. */
const DB_TIMEOUT_MS = 30_000;

describe.skipIf(!db)("audit log is append-only (A-12)", { timeout: DB_TIMEOUT_MS }, () => {
  // db is non-null inside skipIf(!db); each run writes its own uniquely named entry.
  const action = `test.a12.${crypto.randomUUID()}`;
  let id = "";

  beforeAll(async () => {
    id = (await db!.auditLog.create({ data: { action, entity: "test" } })).id;
  }, DB_TIMEOUT_MS);

  afterAll(async () => {
    await db?.$disconnect();
  });

  it("accepts new entries", async () => {
    expect(await db!.auditLog.findUnique({ where: { id } })).toMatchObject({ action });
  });

  it("rejects UPDATE", async () => {
    await expect(db!.auditLog.update({ where: { id }, data: { action: "tampered" } })).rejects.toThrow("append-only");
  });

  it("rejects DELETE", async () => {
    await expect(db!.auditLog.delete({ where: { id } })).rejects.toThrow("append-only");
  });
});
