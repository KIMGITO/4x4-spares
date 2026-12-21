/** What the header and the wishlist hearts need to know about the visitor (GET /api/account/summary). */
export type AccountSummary =
  | { readonly signedIn: false }
  | {
      readonly signedIn: true;
      readonly firstName: string;
      readonly wishlist: readonly string[];
      readonly garage: readonly { readonly slug: string; readonly year: number | null }[];
    };

export const SIGNED_OUT: AccountSummary = { signedIn: false };

/** "James Mwangi" -> "James". */
export function firstName(name: string): string {
  // Splits on runs of spaces: "James  Mwangi" -> ["James", "Mwangi"]; "James" stays whole.
  // https://regex101.com/?regex=%5Cs%2B&testString=James%20%20Mwangi
  return name.trim().split(/\s+/)[0] ?? name;
}
