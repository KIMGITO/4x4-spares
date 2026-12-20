/** Public site origin, e.g. https://4x4partsconnect.co.ke (SITE_URL). Used for canonical URLs, sitemaps and structured data. */
export function siteUrl(): string {
  return process.env.SITE_URL ?? "http://localhost:3000";
}

/** Absolute URL for a path on this site. */
export function absoluteUrl(path: string): string {
  return new URL(path, siteUrl()).toString();
}

/**
 * Pre-launch switch (D-43): search engines are blocked on every page unless ALLOW_INDEXING is "true".
 * Read at build time by next.config.ts (X-Robots-Tag header) and robots.ts.
 */
export function indexingAllowed(): boolean {
  return process.env.ALLOW_INDEXING === "true";
}
