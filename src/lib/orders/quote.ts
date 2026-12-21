/** Quote links are valid for 48 hours (flows.md, Pay a quote). */
export const QUOTE_VALID_HOURS = 48;

/** A quote can be paid or declined until, but not at, its expiry time. */
export function quoteOpen(quote: { readonly expiresAt: Date }, now: Date): boolean {
  return now < quote.expiresAt;
}
