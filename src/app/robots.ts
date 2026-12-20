import type { MetadataRoute } from "next";
import { COUNTRY_CODES } from "@/lib/countries";

/** Admin, accounts, cart, checkout and the dev component gallery are never crawled (flows.md, SEO checklist). */
const PRIVATE_COUNTRY_PATHS = ["account", "cart", "checkout", "sign-in", "quote", "track"] as const;

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.SITE_URL ?? "http://localhost:3000";
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api", "/styleguide", ...COUNTRY_CODES.flatMap((c) => PRIVATE_COUNTRY_PATHS.map((path) => `/${c}/${path}`))],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
