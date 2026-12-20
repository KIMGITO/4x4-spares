import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";

/** OpenNext on Cloudflare Workers; the Next.js cache is stored in R2. */
export default defineCloudflareConfig({
  incrementalCache: r2IncrementalCache,
});
