// Entry point of the Cloudflare Worker (wrangler.jsonc "main"). Both imports are made by `pnpm build:worker`.
import nextWorker from "../.open-next/worker.js";
import savedPages from "../.open-next/saved-pages.json";
import { serve } from "./serve";

const worker = {
  fetch: (request, env, ctx) => serve(request, env, savedPages, (forwarded) => nextWorker.fetch(forwarded, env, ctx)),

  /** Cron Trigger (wrangler.jsonc): runs the scheduled work inside the app, through its own protected route. */
  async scheduled(_event, env, ctx) {
    const request = new Request(new URL("/api/scheduled", env.SITE_URL), { method: "POST", headers: { authorization: `Bearer ${env.CRON_SECRET ?? ""}` } });
    const response = await nextWorker.fetch(request, env, ctx);
    console.log(`Scheduled run: ${response.status} ${await response.text()}`);
  },
};

export default worker;
