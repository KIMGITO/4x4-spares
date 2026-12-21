/**
 * Saves every public page of the finished build as a file for cloudflare/serve.ts (D-93).
 * Runs after `opennextjs-cloudflare build`: starts that same build with `next start`, asks for each
 * page in the sitemap, the sign-in pages and every filter link shown on those pages ("/ke/shop?make=toyota"),
 * and writes the answers into the Worker's static assets. Search results are not saved.
 * Any page that does not answer in full stops the deploy.
 */
import { spawn } from "node:child_process";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const PORT = 3177;
const ORIGIN = `http://localhost:${PORT}`;
const ASSETS = ".open-next/assets";
const FOLDER = "saved";
const TIME_ZONE = "Africa/Nairobi";
const ROUTE_INDEX = "/api/catalogue/routes";
const KEEP_HEADERS = ["strict-transport-security", "x-content-type-options", "referrer-policy", "x-frame-options", "permissions-policy", "x-robots-tag"];
/** Files Next.js would otherwise make on request. At the top of the assets, Cloudflare sends them without the Worker. */
const ROOT_FILES = ["icon.png", "apple-icon.png", "robots.txt", "sitemap.xml"];
const SIGN_IN_PAGES = ["", "/phone", "/forgot"];
/** Shows or hides its form by the Worker's Turnstile keys, which are not known while saving. */
const NOT_SAVED = /\/request-a-part$/;
const START_TRIES = 60;

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

async function waitForServer() {
  for (let i = 0; i < START_TRIES; i += 1) {
    const ready = await fetch(`${ORIGIN}/robots.txt`).then((r) => r.ok, () => false);
    if (ready) return;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error("next start did not answer within a minute.");
}

async function get(pathname) {
  const response = await fetch(ORIGIN + pathname, { redirect: "manual" });
  const body = await response.text();
  if (response.status !== 200) throw new Error(`${pathname} answered ${response.status}`);
  return { response, body };
}

async function save(pathname, extension, body) {
  const file = path.join(ASSETS, FOLDER, `${pathname}${extension}`);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, body);
}

/** Links with a filter or a return path in a page: href="/ke/shop?make=toyota" -> "/ke/shop?make=toyota". */
function queryLinks(body) {
  return [...body.matchAll(/href="(\/[^"?#]+\?[^"#]+)"/g)].map((match) => {
    const url = new URL(match[1].replaceAll("&amp;", "&"), ORIGIN);
    return `${url.pathname}?${url.searchParams}`;
  });
}

async function savePages() {
  const savedOn = today();
  for (const name of ROOT_FILES) {
    const response = await fetch(`${ORIGIN}/${name}`);
    if (!response.ok) throw new Error(`/${name} answered ${response.status}`);
    await writeFile(path.join(ASSETS, name), Buffer.from(await response.arrayBuffer()));
  }
  const index = await get(ROUTE_INDEX);
  await save(ROUTE_INDEX, ".json", index.body);
  const products = new Set(JSON.parse(index.body).products);

  const sitemap = (await get("/sitemap.xml")).body;
  // Sitemap entries: "<loc>https://example.com/ke/shop</loc>" -> "/ke/shop".
  const storePaths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname).filter((pathname) => !NOT_SAVED.test(pathname));
  const countries = [...new Set(storePaths.map((p) => p.split("/")[1]))];
  const signInPaths = countries.flatMap((country) => SIGN_IN_PAGES.map((page) => `/${country}/sign-in${page}`));
  if (storePaths.length === 0 || products.size === 0) throw new Error("The sitemap or the catalogue is empty.");

  const pages = { [ROUTE_INDEX]: { asset: `/${FOLDER}${ROUTE_INDEX}.json` } };
  let headers = {};
  let googleSignIn = false;
  const firstPaths = [...storePaths, ...signInPaths];
  const known = new Set(firstPaths);
  const linked = new Set();
  /** Saves one page and returns what it answered. The file of a page with a query is named by number. */
  async function savePage(address) {
    const [pathname, query] = address.split("?");
    const { response, body } = await get(address);
    if (!body.trimEnd().endsWith("</html>")) throw new Error(`${address} is not a complete page`);
    const name = query ? `/filtered/${Object.keys(pages).length}` : pathname;
    await save(name, ".html", body);
    pages[address] = {
      asset: `/${FOLDER}${name}`,
      ...(products.has(pathname.split("/").slice(2).join("/")) ? { dated: true } : {}),
      ...(signInPaths.includes(pathname) ? { signIn: true } : {}),
    };
    return { response, body };
  }
  for (const address of firstPaths) {
    const { response, body } = await savePage(address);
    if (signInPaths.includes(address) && body.includes("Continue with Google")) googleSignIn = true;
    headers = Object.fromEntries(KEEP_HEADERS.flatMap((name) => (response.headers.has(name) ? [[name, response.headers.get(name)]] : [])));
    for (const link of queryLinks(body)) if (known.has(link.split("?")[0])) linked.add(link);
  }
  for (const address of linked) await savePage(address);
  if (today() !== savedOn) throw new Error("Midnight passed while saving, so delivery dates may be mixed. Run it again.");
  const manifest = { savedOn, timeZone: TIME_ZONE, googleSignIn, headers, pages };
  await writeFile(".open-next/saved-pages.json", JSON.stringify(manifest));
  console.log(`Saved ${Object.keys(pages).length} pages for ${savedOn}.`);
}

await rm(path.join(ASSETS, FOLDER), { recursive: true, force: true });
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], { stdio: ["ignore", "ignore", "inherit"] });
try {
  await waitForServer();
  await savePages();
} finally {
  server.kill();
}
