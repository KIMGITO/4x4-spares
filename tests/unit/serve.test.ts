// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { DIRECT_HEADER, type SavedPages, serve, type ServeEnv } from "../../cloudflare/serve";

const ORIGIN = "https://store.test";
const TODAY = new Date("2026-12-21T09:00:00Z");
const TOMORROW = new Date("2026-12-21T21:30:00Z"); // half past midnight in Nairobi
const WHOLE = "<!DOCTYPE html><html><body>from next</body></html>";

const SAVED: SavedPages = {
  savedOn: "2026-12-21",
  timeZone: "Africa/Nairobi",
  googleSignIn: false,
  headers: { "x-frame-options": "DENY" },
  pages: {
    "/ke/shop": { asset: "/saved/ke/shop" },
    "/ke/shop?make=toyota": { asset: "/saved/filtered/9" },
    "/ke/brakes/pads": { asset: "/saved/ke/brakes/pads", dated: true },
    "/ke/sign-in": { asset: "/saved/ke/sign-in", signIn: true },
  },
};

function html(body: string, status = 200): Response {
  return new Response(body, { status, headers: { "content-type": "text/html" } });
}

function setup(answers: (() => Response)[] = [() => html(WHOLE)]) {
  const self = vi.fn(async (_request: Request) => (answers.length > 1 ? answers.shift()! : answers[0])());
  const next = vi.fn(async (_request: Request) => html("direct"));
  const env: ServeEnv = {
    ASSETS: { fetch: async (request) => html(`saved ${new URL(request.url).pathname}`) },
    WORKER_SELF_REFERENCE: { fetch: self },
  };
  const ask = (path: string, init: RequestInit = {}, now = TODAY, extra: Partial<ServeEnv> = {}) =>
    serve(new Request(ORIGIN + path, init), { ...env, ...extra }, SAVED, next, now);
  return { ask, self, next };
}

const SIGNED_IN = { headers: { cookie: "__Secure-better-auth.session_token=abc" } };

describe("saved pages (D-93)", () => {
  it("sends a public page without starting Next.js, with the security headers", async () => {
    const { ask, self, next } = setup();
    const response = await ask("/ke/shop?utm_source=x&fbclid=1");
    expect(await response.text()).toBe("saved /saved/ke/shop");
    expect(response.headers.get("x-frame-options")).toBe("DENY");
    expect(self).not.toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  it("never sends the unfiltered page for a filter", async () => {
    const { ask } = setup();
    expect(await (await ask("/ke/shop?make=nissan")).text()).toBe(WHOLE);
    expect(await (await ask("/ke/shop?make=toyota&type=pads")).text()).toBe(WHOLE);
    expect(await (await ask("/ke/shop?make=toyota&utm_source=x")).text()).toBe("saved /saved/filtered/9");
  });

  it("works delivery dates out again on a new day, and falls back to the saved page", async () => {
    expect(await (await setup().ask("/ke/brakes/pads")).text()).toContain("saved");
    expect(await (await setup().ask("/ke/brakes/pads", {}, TOMORROW)).text()).toBe(WHOLE);
    expect(await (await setup([() => html("", 503)]).ask("/ke/brakes/pads", {}, TOMORROW)).text()).toContain("saved");
  });

  it("uses the saved sign-in page only for signed-out visitors while Google sign-in matches", async () => {
    const { ask } = setup();
    expect(await (await ask("/ke/sign-in")).text()).toContain("saved");
    expect(await (await ask("/ke/sign-in", SIGNED_IN)).text()).toBe(WHOLE);
    expect(await (await ask("/ke/sign-in", {}, TODAY, { GOOGLE_CLIENT_ID: "a", GOOGLE_CLIENT_SECRET: "b" })).text()).toBe(WHOLE);
  });
});

describe("requests from the page itself", () => {
  it("skips link prefetches and opens saved pages as normal pages", async () => {
    const { ask, self } = setup();
    expect((await ask("/ke/shop", { headers: { rsc: "1", "next-router-prefetch": "1" } })).status).toBe(204);
    const click = await ask("/ke/shop?_rsc=abc", { headers: { rsc: "1" } });
    expect(click.headers.get("content-type")).toContain("text/html");
    expect(self).not.toHaveBeenCalled();
  });

  it("answers the account summary itself for signed-out visitors only", async () => {
    const { ask, self } = setup([() => Response.json({ signedIn: true })]);
    expect(await (await ask("/api/account/summary")).json()).toEqual({ signedIn: false });
    expect(self).not.toHaveBeenCalled();
    expect(await (await ask("/api/account/summary", SIGNED_IN)).json()).toEqual({ signedIn: true });
  });
});

describe("pages that need Next.js", () => {
  it("tries again after an error", async () => {
    const { ask, self } = setup([() => html("error code: 1102", 503), () => html(WHOLE)]);
    expect(await (await ask("/ke/search?q=pads")).text()).toBe(WHOLE);
    expect(self).toHaveBeenCalledTimes(2);
    expect(self.mock.calls[0][0].headers.get(DIRECT_HEADER)).toBe("1");
  });

  it("tries again when a page ended early", async () => {
    const { ask } = setup([() => html("<!DOCTYPE html><html>"), () => html(WHOLE)]);
    expect(await (await ask("/ke/search?q=pads")).text()).toBe(WHOLE);
  });

  it("shows a try-again page when every attempt fails", async () => {
    const response = await setup([() => { throw new Error("exceeded CPU"); }]).ask("/ke/search?q=pads");
    expect(response.status).toBe(503);
    expect(await response.text()).toContain("Try again");
  });

  it("sends forms straight to Next.js, once", async () => {
    const { ask, self, next } = setup();
    await ask("/ke/sign-in", { method: "POST", body: "a=b" });
    expect(next).toHaveBeenCalledTimes(1);
    expect(self).not.toHaveBeenCalled();
  });
});
