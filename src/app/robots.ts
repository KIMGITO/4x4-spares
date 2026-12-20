import type { MetadataRoute } from "next";
import { COUNTRY_CODES } from "@/lib/countries";
import { indexingAllowed, siteUrl } from "@/lib/site-url";

/** Admin, accounts, cart, checkout and the dev component gallery are never crawled (flows.md, SEO checklist). */
const PRIVATE_COUNTRY_PATHS = ["account", "cart", "checkout", "sign-in", "quote", "track"] as const;

export default function robots(): MetadataRoute.Robots {
  // Pre-launch: nothing is crawled until ALLOW_INDEXING=true (D-43).
  if (!indexingAllowed()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api", "/styleguide", ...COUNTRY_CODES.flatMap((c) => PRIVATE_COUNTRY_PATHS.map((path) => `/${c}/${path}`))],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
