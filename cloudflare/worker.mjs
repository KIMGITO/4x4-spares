// Entry point of the Cloudflare Worker (wrangler.jsonc "main"). Both imports are made by `pnpm build:worker`.
import nextWorker from "../.open-next/worker.js";
import savedPages from "../.open-next/saved-pages.json";
import { serve } from "./serve";

const worker = {
  fetch: (request, env, ctx) => serve(request, env, savedPages, (forwarded) => nextWorker.fetch(forwarded, env, ctx)),
};

export default worker;
