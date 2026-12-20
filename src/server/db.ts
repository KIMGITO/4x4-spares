import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { PrismaPg } from "@prisma/adapter-pg";
import { cache } from "react";
import { PrismaClient } from "@/generated/prisma/client";

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super("DATABASE_URL is not set.");
    this.name = "DatabaseNotConfiguredError";
  }
}

/**
 * On Cloudflare: one Prisma client per request. Workers cannot share a connection
 * pool between requests; Hyperdrive does the pooling.
 * In Node (next build, next dev, scripts): one shared client per process, so prerendering
 * many pages does not open a new pool per query and exhaust the database's connection limit (D-64).
 */
export function createDb(): PrismaClient {
  const hyperdrive = cloudflareEnv()?.HYPERDRIVE;
  if (hyperdrive) return newClient(hyperdrive.connectionString);
  nodeClient ??= newClient(databaseUrl());
  return nodeClient;
}

let nodeClient: PrismaClient | undefined;

function newClient(connectionString: string): PrismaClient {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

/** The request's client. Inside "use cache" functions call createDb() instead: cached code may not reuse request-scoped objects. */
export const getDb = cache(createDb);

/** Outside Cloudflare: DATABASE_URL. */
function databaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) throw new DatabaseNotConfiguredError();
  return url;
}

/** getCloudflareContext throws outside the Workers runtime (next dev, tests); there is no binding then. */
function cloudflareEnv(): CloudflareEnv | undefined {
  try {
    return getCloudflareContext().env;
  } catch {
    return undefined;
  }
}
