// The Worker that Cloudflare runs: OpenNext's request handler plus the Cron Trigger in wrangler.jsonc.
// eslint-disable-next-line @typescript-eslint/ban-ts-comment -- the file exists only after `opennextjs-cloudflare build`, so "expect-error" would fail after a build
// @ts-ignore
import handler from "./.open-next/worker.js";

interface CronEnv {
  readonly SITE_URL: string;
  readonly CRON_SECRET?: string;
}

const worker = {
  fetch: handler.fetch,

  /** Runs the scheduled work inside the app, through its own protected route. */
  async scheduled(_event: unknown, env: CronEnv, ctx: { waitUntil(promise: Promise<unknown>): void }): Promise<void> {
    const request = new Request(new URL("/api/scheduled", env.SITE_URL), { method: "POST", headers: { authorization: `Bearer ${env.CRON_SECRET ?? ""}` } });
    const response: Response = await handler.fetch(request, env, ctx);
    console.log(`Scheduled run: ${response.status} ${await response.text()}`);
  },
};

export default worker;
