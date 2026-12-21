import { getSessionCookie } from "better-auth/cookies";
import { SIGNED_OUT } from "@/lib/account-summary";
import { todayIn } from "@/server/pricing/calendar";

/**
 * Decides how each request is answered on Cloudflare (D-93). Starting Next.js costs more than the free
 * plan's 10 ms of CPU, so public pages are saved as files at deploy time (scripts/save-pages.mjs) and sent
 * from here without starting it. Everything personal, filtered or submitted still goes to Next.js.
 */

export interface SavedPage {
  /** Path of the file in the static assets. */
  readonly asset: string;
  /** Shows delivery dates, so it is only right on the day it was saved. */
  readonly dated?: boolean;
  /** The sign-in pages: right only for signed-out visitors, and only while Google sign-in is on or off as it was when saved. */
  readonly signIn?: boolean;
}

export interface SavedPages {
  /** Store date the pages were saved on, e.g. "2026-12-21". */
  readonly savedOn: string;
  readonly timeZone: string;
  readonly googleSignIn: boolean;
  /** Security and robots headers Next.js sends with every page. */
  readonly headers: Readonly<Record<string, string>>;
  /** By address, with the query for filter links: "/ke/shop", "/ke/shop?make=toyota". */
  readonly pages: Readonly<Record<string, SavedPage>>;
}

interface Fetcher {
  readonly fetch: (request: Request) => Promise<Response>;
}

export interface ServeEnv {
  readonly ASSETS: Fetcher;
  /** This same Worker: each call through it is a new invocation with its own CPU allowance. */
  readonly WORKER_SELF_REFERENCE: Fetcher;
  readonly GOOGLE_CLIENT_ID?: string;
  readonly GOOGLE_CLIENT_SECRET?: string;
}

/** Marks a call this Worker makes to itself, so it goes straight to Next.js. */
export const DIRECT_HEADER = "x-store-direct";
/** More tries would only use up the CPU allowance sooner. */
const ATTEMPTS = 2;
const HTML = "text/html; charset=utf-8";
/** Advert and analytics parameters never change a page. */
const TRACKING_PARAM = /^(utm_\w+|gclid|gbraid|wbraid|fbclid|msclkid|ttclid)$/;

export async function serve(request: Request, env: ServeEnv, saved: SavedPages, next: (request: Request) => Promise<Response>, now: Date = new Date()): Promise<Response> {
  const url = new URL(request.url);
  const readOnly = request.method === "GET" || request.method === "HEAD";
  if (!readOnly || request.headers.has(DIRECT_HEADER) || url.pathname.startsWith("/_next/") || url.pathname.startsWith("/cdn-cgi/")) return next(request);

  // Next.js asks for every visible link in advance: dozens of requests per page view. A link still works without it.
  if (request.headers.has("next-router-prefetch") || request.headers.has("next-router-segment-prefetch")) {
    return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  }

  const signedIn = Boolean(getSessionCookie(request));
  if (url.pathname === "/api/account/summary" && !signedIn) {
    return Response.json(SIGNED_OUT, { headers: { "Cache-Control": "private, no-store" } });
  }

  const page = savedPage(url, saved, signedIn, env);
  const isNavigation = request.headers.has("rsc");
  if (page && isNavigation) return openAsPage();
  if (page?.dated && saved.savedOn !== todayIn(saved.timeZone, now)) {
    // The dates are from an earlier day: work them out again, and use the saved page only if that fails.
    return (await askNext(request, env)) ?? sendSaved(request, env, saved, page);
  }
  if (page) return sendSaved(request, env, saved, page);

  const answer = await askNext(request, env);
  if (answer) return answer;
  return isNavigation ? openAsPage() : busy();
}

function savedPage(url: URL, saved: SavedPages, signedIn: boolean, env: ServeEnv): SavedPage | null {
  const query = new URLSearchParams([...url.searchParams].filter(([name]) => name !== "_rsc" && !TRACKING_PARAM.test(name))).toString();
  const address = query ? `${url.pathname}?${query}` : url.pathname;
  if (!Object.hasOwn(saved.pages, address)) return null;
  const page = saved.pages[address];
  if (page.signIn && (signedIn || saved.googleSignIn !== Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET))) return null;
  return page;
}

async function sendSaved(request: Request, env: ServeEnv, saved: SavedPages, page: SavedPage): Promise<Response> {
  const file = await env.ASSETS.fetch(new Request(new URL(page.asset, request.url), { method: request.method, headers: request.headers }));
  const headers = new Headers(file.headers);
  for (const [name, value] of Object.entries(saved.headers)) headers.set(name, value);
  return new Response(file.body, { status: file.status, headers });
}

/** A click inside the site expects Next.js data; an ordinary page makes the browser open the link normally. */
function openAsPage(): Response {
  return new Response("<!DOCTYPE html>", { headers: { "Content-Type": HTML, "Cache-Control": "no-store" } });
}

/**
 * Asks Next.js, again if Cloudflare stopped it. A stopped request shows up as an exception, a 5xx
 * or a page that ends early with status 200, so pages are read to the end before they are sent.
 */
async function askNext(request: Request, env: ServeEnv): Promise<Response | null> {
  for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
    const response = await askOnce(request, env);
    if (response) return response;
  }
  return null;
}

async function askOnce(request: Request, env: ServeEnv): Promise<Response | null> {
  const headers = new Headers(request.headers);
  headers.set(DIRECT_HEADER, "1");
  try {
    const response = await env.WORKER_SELF_REFERENCE.fetch(new Request(request, { headers, redirect: "manual" }));
    if (response.status >= 500) return null;
    if (request.method === "HEAD" || !response.body || !response.headers.get("content-type")?.startsWith("text/html")) return response;
    const body = await response.arrayBuffer();
    return isWholePage(body) ? new Response(body, response) : null;
  } catch {
    return null;
  }
}

const PAGE_END = "</html>";

function isWholePage(body: ArrayBuffer): boolean {
  const tail = body.slice(Math.max(0, body.byteLength - PAGE_END.length * 4));
  return new TextDecoder().decode(tail).trimEnd().endsWith(PAGE_END);
}

function busy(): Response {
  const page = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Please try again | 4x4 Parts Connect</title></head><body style="font-family:sans-serif;max-width:480px;margin:64px auto;padding:0 16px;color:#141414"><h1>This page did not load</h1><p>The store is busy. Please try again in a few seconds.</p><p><a href="" style="color:#B00009">Try again</a></p><p><a href="/" style="color:#B00009">Go to the home page</a></p></body></html>`;
  return new Response(page, { status: 503, headers: { "Content-Type": HTML, "Cache-Control": "no-store", "Retry-After": "5" } });
}
