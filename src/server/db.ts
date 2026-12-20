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
 * One Prisma client per request. Cloudflare Workers cannot share a connection
 * pool between requests; Hyperdrive does the pooling in production.
 */
export function createDb(): PrismaClient {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: connectionString() }) });
}

/** The request's client. Inside "use cache" functions call createDb() instead: cached code may not reuse request-scoped objects. */
export const getDb = cache(createDb);

/** On Cloudflare: the Hyperdrive binding (pooled, near Supabase). Locally: DATABASE_URL. */
function connectionString(): string {
  const hyperdrive = cloudflareEnv()?.HYPERDRIVE;
  if (hyperdrive) return hyperdrive.connectionString;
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
