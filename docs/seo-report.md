# SEO report

One row per public route, filled in when the route is built (CLAUDE.md section 8). Lighthouse is mobile; targets: Performance ≥ 90, SEO = 100, Accessibility ≥ 95.

| Route | Title / description | H1 | Structured data | Canonical, OG, sitemap | Lighthouse P / SEO / A11y | Date | Issues |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/ke` | "4x4 spare parts in Kenya, from Dubai"; description names makes from the vehicle list (D-58), 155 max (`pageMetadata`) | One H1 "The right part. Any terrain." | Organization + AutoPartsStore (from Store settings, with `slogan`) | Canonical `/ke`, OG + Twitter with hero image, in sitemap | Not measured | 2026-12-20 | Home is indexable in code; the whole site is noindex until launch (D-43). |
| `/ke/shop`, `/ke/[category]` | Per page; category SEO title/description from admin fields when set | One H1 in the banner ("Brakes for your 4x4", or "Brakes for Toyota Prado 150" with a vehicle) | BreadcrumbList | Canonical without filters, OG + Twitter, every category in sitemap | Not measured | 2026-12-20 | Filtered URLs (`?make=`) share the canonical of the base page. |
| `/ke/vehicles`, `/ke/vehicles/[vehicle]` | "[Make] [model] parts in Kenya" | One H1 | BreadcrumbList | Canonical, OG, every vehicle in sitemap | Not measured | 2026-12-20 | FAQPage and a unique intro per model wait for content (admin, Phase 6); `intro` column exists. Parts are a filtered grid, not yet grouped by category. |
| `/ke/[category]/[slug]` | Name + OEM number in title ("Front Brake Pads - Toyota Land Cruiser Prado 150 04465-60320", clipped to 60) | One H1 | Product + Offer (KES, availability, condition, mpn), BreadcrumbList; quote items have no Offer | Canonical, OG with product photo, every product in sitemap | Not measured | 2026-12-20 | AggregateRating added with approved reviews (Phase 6). Internal links to vehicle pages from the fit list. |
| `/ke/laptops-phones` | "Laptops and phones in Kenya, new and ex-UK" | One H1 in the hero | BreadcrumbList | Canonical, OG, in sitemap | Not measured | 2026-12-20 | |
| `/ke/deals` | "Deals on 4x4 parts, laptops and phones" | One H1 | BreadcrumbList | Canonical, in sitemap | Not measured | 2026-12-20 | |
| `/ke/search` | "Search" | One H1 ("Results for …") | BreadcrumbList | noindex, follow; not in sitemap | Not measured | 2026-12-20 | Result pages change per query. |
| `/ke/request-a-part` | | | BreadcrumbList | | | | Not built |
| `/ke/blog` | | | BreadcrumbList | | | | Not built |
| `/ke/blog/[slug]` | | | Article, BreadcrumbList | | | | Not built |
| `/ke/faqs` | | | FAQPage | | | | Not built |
| `/ke/legal/[slug]` | | | BreadcrumbList | | | | Not built |

Deliberately excluded from the sitemap and set to noindex: `/ke/cart`, `/ke/checkout/*`, `/ke/account/*`, `/ke/sign-in*`, `/ke/quote/*`, `/ke/track/*`, `/admin/*`.

## Site-wide (Phase 1)

- `robots.txt`: allows `/`, disallows `/admin`, `/api`, `/styleguide` and per country `/ke/account`, `/ke/cart`, `/ke/checkout`, `/ke/sign-in`, `/ke/quote`, `/ke/track`; points to `/sitemap.xml` (sitemap built in Phase 2 with the first indexable pages).
- Admin: `noindex, nofollow` meta tag and `X-Robots-Tag` header.
- Country path `/ke/` in place; `/` redirects to `/ke` (307, so it can change when more countries go live). hreflang is added when a second country goes live.
- Fonts self-hosted through next/font (no requests to Google from visitors); logos served as trimmed WebP (59 KB and 39 KB, from 503 KB and 295 KB PNG).

## Phase 2 checks (20 Dec 2026)

- Server-rendered: product names, prices and filters are in the HTML (checked with curl, no JavaScript).
- Images: WebP or SVG with alt text; `next/image` sets width/height; the first four cards and the hero load first, the rest lazy-load.
- Missing pages: unknown category, product or vehicle answers 404 from the proxy (D-42), checked by e2e.
- Sitemap `/sitemap.xml`: home, shop, vehicles, laptops & phones, deals, every category, vehicle and product. Search, cart, checkout, account and admin are left out.
- Titles and descriptions are clipped to 60 and 155 characters by `src/lib/seo.ts`.
- Lighthouse not measured yet: it is not installed here. Run it against the deployed site before Phase 2 is signed off, and record the scores above.

## Fixed: listing pages rendered on the client on Cloudflare (found 20 Dec, fixed 21 Dec 2026, D-78)

- On Cloudflare Workers, `/ke/shop`, `/ke/laptops-phones` and `/ke/search` failed to resume their prerendered shell ("Expected the resume to render <sc> in this slot but instead it rendered <sc3>"), so the product list was not in the server HTML.
- Cause: OpenNext bundles the server with esbuild, which renamed Next.js's root `App` component from `sc` to `sc3`; React compares component names when it resumes the shell built by `next build`.
- Fix: esbuild `keepNames` (patch to `@opennextjs/cloudflare`). Checked 21 Dec 2026 on the deployed site: `/ke/shop` 9 product links in the HTML, `/ke/laptops-phones` 8, `/ke/search?q=pads` 1, `/ke/brakes` 2, home 20; each under 1.1 s.

## Storefront polish checks (21 Dec 2026, D-66..D-73)

- Product page: still one `<h1>` (now Inter semibold, smaller); Product + Offer JSON-LD unchanged. No AggregateRating until approved reviews exist (Phase 6).
- Footer: the mobile link groups are `<details>` sections; the links are in the server HTML and crawlable when folded. Desktop and mobile copies of the footer links are both in the HTML (one hidden by CSS).
- Listing pages: the applied-filter chips are plain links to filtered URLs, which already carry their canonical tags; no new indexable URLs.
- Product card photos keep explicit `sizes`, alt text and lazy loading below the fold.
- Lighthouse still not measured (see above).

## Storefront clean-up (21 Dec 2026, D-79, D-80)

- Product page: still one `<h1>`; Description, Specifications and Often bought together are `<h2>` sections in the server HTML (no tabs, so nothing is hidden). Product + Offer JSON-LD unchanged. Photos after the first are lazy-loaded and keep alt text and `sizes`.
- Often bought together links to the related product pages (internal links kept), with thumbnails only.
- Laptops & phones: one `<h1>`; the trust tiles are gone (no headings lost).
- Make filter fix: chips are plain links to filtered URLs, no new indexable URLs.
- Lighthouse still not measured (see above).

## Accounts (Phase 3, 21 Dec 2026)

- `/ke/sign-in` (and `/phone`, `/verify`, `/forgot`, `/reset`) and `/ke/account/*`: `noindex` meta, disallowed in robots.txt (`sign-in`, `account`), left out of the sitemap (CLAUDE.md 8). One `<h1>` each.
- Store pages are unchanged and still cached: the account name, wishlist count and hearts load after the page shows (D-86).

## Phone fixes (21 Dec 2026, D-91, D-92)

- Applied-filter chips are still plain links in the server HTML; no new URLs. Headings, titles and structured data unchanged.
- **Open, blocks launch:** the live Worker intermittently answers 503 "error code: 1102" (CPU limit exceeded). Checked 21 Dec 2026: `/ke`, `/ke/search`, `/ke/brakes` and `/ke/shop?make=toyota` failed; `/ke/shop` (9 products in the HTML) and `/ke/laptops-phones` (8) answered 200. This is separate from D-78. The plan calls for Workers Paid (docs/plan.md); check the account's plan first.
- Lighthouse still not measured (see above).

## Saved pages (21 Dec 2026, D-93)

- Public pages are sent as complete HTML files with the same titles, canonicals and structured data as before; the pre-launch `X-Robots-Tag: noindex` header is kept. `robots.txt` and `sitemap.xml` are saved files too.
- Lighthouse not measured in this change.

## Checkout (Phase 4, 21 Dec 2026)

- `/ke/request-a-part`: one `<h1>`, title, description, canonical, BreadcrumbList, in the sitemap. Written to the checklist; Lighthouse and structured data not measured yet.
- Cart, checkout, quote and tracking pages are left out of the sitemap.
