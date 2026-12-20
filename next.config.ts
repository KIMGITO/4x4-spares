import type { NextConfig } from "next";
import { DEFAULT_COUNTRY } from "./src/lib/countries";
import { indexingAllowed } from "./src/lib/site-url";

const nextConfig: NextConfig = {
  cacheComponents: true,
  experimental: {
    // Cloudflare Workers reject the 500 MB limit Next.js passes to zlib when it inflates a page's
    // saved (postponed) state, so every partially prerendered page fell back to a slow full render
    // ("Failed to parse postponed state", ERR_OUT_OF_RANGE). Storing it uncompressed avoids zlib (D-63).
    disableResumeDataCacheCompression: true,
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    // The site lives under a country path (/ke/...) so more countries can be added later.
    return [{ source: "/", destination: `/${DEFAULT_COUNTRY}`, permanent: false }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      // Pre-launch: block indexing of the whole site until ALLOW_INDEXING=true (D-43).
      ...(indexingAllowed() ? [] : [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }]),
    ];
  },
};

export default nextConfig;
