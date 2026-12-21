/** Adds ?next= (or &next=) so the customer returns to the page they came from after signing in. */
export function withNext(href: string, next: string): string {
  return `${href}${href.includes("?") ? "&" : "?"}next=${encodeURIComponent(next)}`;
}
