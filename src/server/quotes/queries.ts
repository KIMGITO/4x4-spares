import "server-only";
import type { CountryCode } from "@/lib/countries";
import { getDb } from "@/server/db";

function findQuote(country: CountryCode, token: string) {
  return getDb().quote.findFirst({
    where: { token, order: { countryCode: country } },
    include: { order: { include: { lines: { orderBy: { sortOrder: "asc" } }, payments: { where: { status: "pending" }, select: { id: true } } } } },
  });
}
export type QuoteRecord = NonNullable<Awaited<ReturnType<typeof findQuote>>>;

/** The quote behind a private link, or null. */
export async function getQuote(country: CountryCode, token: string): Promise<QuoteRecord | null> {
  return findQuote(country, token);
}
