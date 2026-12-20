import { notFound } from "next/navigation";
import type { CurrencyCode } from "./money";

/**
 * Countries the store can serve. Only Kenya is live; Uganda and Tanzania are
 * added here (plus their settings in the database) without a rebuild of pages.
 */
export interface Country {
  readonly code: string;
  readonly name: string;
  readonly currency: CurrencyCode;
  /** BCP 47 locale for hreflang and number formatting. */
  readonly locale: string;
  /** IANA time zone: "today" for delivery estimates. */
  readonly timeZone: string;
}

export const COUNTRIES = {
  ke: { code: "ke", name: "Kenya", currency: "KES", locale: "en-KE", timeZone: "Africa/Nairobi" },
} as const satisfies Record<string, Country>;

export type CountryCode = keyof typeof COUNTRIES;

export const DEFAULT_COUNTRY: CountryCode = "ke";

export const COUNTRY_CODES = Object.keys(COUNTRIES) as readonly CountryCode[]; // keys of a const object are exactly CountryCode

export function isCountryCode(value: string): value is CountryCode {
  return Object.hasOwn(COUNTRIES, value);
}

/** The country code from a route param; anything else is a 404 (the proxy normally answers first). */
export function toCountryCode(code: string): CountryCode {
  if (!isCountryCode(code)) notFound();
  return code;
}
