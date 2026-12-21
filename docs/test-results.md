# Test results

One row per test ID from `docs/flows.md`. Update after every run: date, Pass or Fail, notes.

| ID | Area | Expected result | Date run | Result | Notes |
| --- | --- | --- | --- | --- | --- |
| C-01 | Search | Only parts marked as fitting Prado 150 are listed; vehicle stays selected on other pages | 2026-12-20 | Pass | tests/e2e/catalogue.spec.ts, desktop and mobile, run twice each. Fixed a real bug on the way: "Change vehicle" was undone by the page being left (VehicleSync). Tests wait for hydration (D-55); dev-server timeouts raised to 15 s. |
| C-02 | Search | The matching brake pads appear first | 2026-12-20 | Pass | tests/e2e/catalogue.spec.ts, desktop and mobile. |
| C-03 | Laptops & phones | Only ex-UK laptops with 16GB RAM shown; counts update | 2026-12-20 | Pass | Desktop, run twice (filters sit under results on mobile). Facet counts also unit-tested (tests/unit/catalogue.test.ts). |
| C-04 | Sign in | Account created with name + email; returned to the page they were on | 2026-12-21 | Partly run | Return to the page: Pass (tests/e2e/accounts.spec.ts, phone sign-in from a product page). Google itself not run: needs the Google OAuth keys (plan.md, Accounts to open). Google keeps only name, email, Google ID (D-85). |
| C-05 | Sign in | Code entry locked for 15 minutes; message explains why | 2026-12-21 | Pass | tests/e2e/accounts.spec.ts (desktop): tries-left message after each wrong code, "locked for 15 minutes" on the fifth, and a new code cannot be requested while locked. Lock rule unit-tested (tests/unit/sign-in.test.ts). |
| C-06 | Sign in | Code rejected as expired; can request a new one | 2026-12-21 | Pass | tests/e2e/accounts.spec.ts (desktop): code aged past 10 minutes in the database is rejected as expired; a new code is sent. |
| C-07 | Checkout | Total = item price only; delivery shows FREE; pay now available | 2026-12-21 | Pass | Simulated Paystack, local dev server, desktop and mobile. |
| C-08 | Checkout | Summary shows items, air shipping by chargeable weight, estimated duty & VAT, handling, local delivery; arrival date range shown | 2026-12-21 | Pass | Simulated Paystack, local dev server, desktop and mobile. Pricing also unit-tested. |
| C-09 | Checkout | Shipping price and arrival range update immediately | 2026-12-21 | Pass | Simulated Paystack, local dev server, desktop and mobile. |
| C-10 | Checkout | No payment taken; order submitted as Awaiting quote; customer sees what happens next | 2026-12-21 | Pass | Simulated Paystack, local dev server, desktop and mobile. |
| C-11 | Payment | Order marked Paid only after Paystack confirms the M-Pesa payment; reference saved | 2026-12-21 | Pass | Simulated Paystack, local dev server, desktop and mobile. |
| C-12 | Payment | Order stays Awaiting payment; customer can retry | 2026-12-21 | Pass | Simulated Paystack, local dev server, desktop and mobile. |
| C-13 | Payment | Server recalculates; customer is charged the correct total | 2026-12-21 | Pass | Simulated Paystack, local dev server, desktop and mobile. |
| C-14 | Price change | Customer gets the quoted total, what it includes and a Pay now / Decline link; nothing charged until they pay | 2026-12-21 | Partial | Customer side passes (pay from the link); sending from admin is Phase 5. |
| C-15 | Price change | Request closes; nothing was charged; logged | 2026-12-21 | Partial | Customer side passes; admin view is Phase 5. |
| C-16 | Price change | Not possible: paid prices are final; any refund follows the Returns & Refunds terms | | Not run | |
| C-17 | Tracking | Customer notified; tracking page shows carrier, number and updated estimate | 2026-12-21 | Partial | Tracking page shows carrier and number; admin step is Phase 5. |
| C-18 | Tracking | Shows status and dates, first name and town only | 2026-12-21 | Pass | Simulated Paystack, local dev server, desktop and mobile. |
| C-19 | Reviews | Not allowed; explains only verified buyers can review | | Not run | |
| C-20 | Reviews | Shows as Pending in admin; not public until approved | | Not run | |
| C-21 | Cookies | No analytics or marketing requests are made (check browser network tab) | | Not run | |
| C-22 | Cookies | Analytics stops after withdrawal; choice saved with date | | Not run | |
| A-01 | Admin sign-in | Cannot enter admin | | Not run | |
| A-02 | Admin sign-in | Rejected: only company domain allowed | | N/A | No Workspace SSO at launch (D-20). Check instead: admin sign-in shows no Google option. |
| A-03 | Admin roles | Price fields read-only; server rejects a forced price change | 2026-12-20 | Not run | Partial: the role map denies Sales `price:update` (unit test, tests/unit/permissions.test.ts, pass). The UI and server rejection are tested when product editing is built (Phase 5). |
| A-04 | Refunds | Asks for a fresh 2FA code; refund appears in Payments and the audit log | | Not run | |
| A-05 | Session | Signed out; must sign in with 2FA again | | Not run | |
| A-06 | Products | Product saved as Quote required automatically, with a warning | | Not run | |
| A-07 | Shipping settings | New carts use the new rate; existing orders keep their locked price | | Not run | |
| A-08 | Blog | Appears at the scheduled time with correct SEO title, URL and Article data | | Not run | |
| A-09 | Blog security | Script is removed or shown as text; never runs | | Not run | |
| A-10 | FAQs | Public FAQ page reflects the new order; hidden item gone; FAQ structured data updated | | Not run | |
| A-11 | Legal pages | Version number and last-updated date shown; cookie banner asks again | | Not run | |
| A-12 | Audit log | Not possible for any role | 2026-12-20 | Pass | Database trigger rejects UPDATE, DELETE and TRUNCATE for every user (tests/db/audit-log.test.ts); no role has an audit edit/delete permission (tests/unit/permissions.test.ts). Re-run once the admin audit screen exists (Phase 5). |

## Foundation checks (Phase 1, not in the flows.md test plan)

| Check | Date run | Result | Notes |
| --- | --- | --- | --- |
| Unit tests (money, permissions, components, helpers, password hashing, audit log) | 2026-12-20 | Pass | 23 tests, `pnpm test` |
| E2E smoke: `/` redirects to `/ke`, one H1, 404 for unknown country, admin redirect + noindex, robots.txt, security headers, no "Order via WhatsApp" | 2026-12-20 | Pass | 14 tests (desktop + mobile), `pnpm test:e2e` |
| Lint, typecheck, production build | 2026-12-20 | Pass | `pnpm lint`, `pnpm typecheck`, `pnpm build` |
| Pre-launch robots switch (D-43): robots.txt disallows `/` unless ALLOW_INDEXING=true | 2026-12-20 | Pass | tests/unit/robots.test.ts |
| Cloudflare runtime (local workerd, `opennextjs-cloudflare preview`): `/` → `/ke`, `/ke` 200, `/zz` and `/ke/nope` 404, admin redirect, sign-up writes to the database with a bcrypt hash and role customer, wrong password refused (401), right password signs in | 2026-12-20 | Pass | Test account deleted afterwards |
| Client profile merge (D-57..D-62): unit tests for makes in copy, title fitting, phone brands, sample makes and gearbox category | 2026-12-20 | Pass | 92 unit tests in total; typecheck and lint clean. Pages checked by hand: titles and descriptions on /ke, /ke/shop, /ke/vehicles, /ke/brakes, /ke/gearboxes-transmission; footer tagline and Organization `slogan` present. |
| E2E full run after the client profile merge | 2026-12-20 | Not valid | 12 passed, 12 failed, 2 skipped. During the run another session changed next.config.ts (dev server restarted) and ran a Cloudflare build; load average about 8 and `/ke` took 60 s. Most failures were page-load timeouts. C-01 (desktop) also failed alone: Search did not leave /ke within 15 s. Re-run on an idle machine before marking C-01, C-02 and C-08 again. |
| Storefront polish (D-66..D-73): unit tests for the applied-filters helper, dropdown list position, Rating and product card layout | 2026-12-21 | Pass | 104 unit tests; typecheck and lint clean |
| E2E full run (desktop + Pixel 7), including new tests/e2e/storefront-polish.spec.ts (dropdown on top, tagline, no trust tiles, footer link groups, applied filters, square cards with one-line buttons, search) | 2026-12-21 | Pass | 36 passed, 2 skipped. First run: 5 page-load timeouts on the cold dev server (first compile of /ke took 2 min) and 2 failures from a wrong test locator; all passed on re-run once the pages were compiled. C-01, C-02 and C-08 pass again. |
| Mobile screenshots checked by hand (Pixel 7): shop with filters, product page, footer | 2026-12-21 | Pass | "No reviews yet" wrapped on narrow cards and the price unit line broke badly: both fixed. |
| Storefront clean-up (D-79, D-80): unit tests for Rating (nothing without reviews), product card (4:3 on phones, no tags), make-vs-vehicle rule and make counts with a saved vehicle | 2026-12-21 | Pass | 108 unit tests on the committed tree; typecheck and lint clean |
| E2E storefront and catalogue specs (desktop + Pixel 7), including new D-79/D-80 tests: product card shape, no "No reviews", picking Nissan drops the saved Prado and it stays forgotten on other pages, no bottom tab bar, chips on one line, product page (photo strip, Description and Specifications, no payment logos or fee box, thumbnail strip) | 2026-12-21 | Pass | 28 passed, 2 skipped (C-03 is desktop-only). C-01 desktop timed out once as the first test on a cold dev server and passed on re-run (desktop and mobile). C-01, C-02, C-03 and C-08 pass. Run on a clean worktree of this commit. |

## Accounts checks (Phase 3, 21 Dec 2026)

| Check | Date | Result | Notes |
| --- | --- | --- | --- |
| My account: garage, address, privacy name change, data download, sign out, signed-out redirect to sign-in | 2026-12-21 | Pass | tests/e2e/accounts.spec.ts, desktop. The export contains no tokens or passwords. |
| /api/auth endpoints that would skip the lock answer 404 | 2026-12-21 | Pass | D-84. |
| Sign-in page: email, phone link, noindex, no store header | 2026-12-21 | Pass | Google button hidden without keys (D-77). |
| Unit: lock, phone formats, masks, safe return path, device names, form schemas, route index | 2026-12-21 | Pass | tests/unit/sign-in.test.ts, 47 tests. |

## Phone fixes (21 Dec 2026, D-91, D-92)

| Check | Date | Result | Notes |
| --- | --- | --- | --- |
| Unit: Dropdown, including "opened by touch, search box not focused" | 2026-12-21 | Pass | 11 tests; typecheck and lint clean. |
| Phone viewport 390px: page width, scroll position while using Sort by and Model, list height, chip removal, forced dark mode | 2026-12-21 | Pass | Page was 395px wide on a 390px screen before; now 390. List 311px tall before, 231px now. |
| E2E storefront-polish (desktop + Pixel 7) on the local dev server | 2026-12-21 | Partial | 12 passed, including the new D-91 test; 8 failed. The failures seen were page-load timeouts on a slow dev server. CI runs the full suite on push. |

## Free plan speed (21 Dec 2026, D-93)

| Check | Date | Result | Notes |
| --- | --- | --- | --- |
| Unit: tests/unit/serve.test.ts, and the full unit suite | 2026-12-21 | Pass | Typecheck and lint clean. |
| Every saved page loaded twice on a Cloudflare preview version | 2026-12-21 | Pass | 388 of 388 complete; median 0.7 s, then 0.2 s. |
| Chrome, desktop and Pixel 7, on the preview: home, product, delivery dates, add to cart, back, filter link, sign-in page | 2026-12-21 | Pass | No page errors. |
| Same run: typed search | 2026-12-21 | Fail | 503 on the free plan (needs Next.js). Passes in the local Workers runtime, which has no CPU limit. |

## Checkout (Phase 4, 21 Dec 2026)

| Check | Date | Result | Notes |
| --- | --- | --- | --- |
| Unit and database tests | 2026-12-21 | Pass | 246 passed, `pnpm test`. |
| Lint and typecheck | 2026-12-21 | Pass | |
| Real Paystack test keys | | Not run | Waiting for the owner's keys. |
| Request a part in the browser | 2026-12-21 | Pass | tests/e2e/request-part.spec.ts, desktop and mobile. Photos saved to a local folder; R2 and Turnstile not tested. |
| Production build (`opennextjs-cloudflare build`) | 2026-12-21 | Pass | |
| Cloudflare runtime (local workerd, `opennextjs-cloudflare preview`): checkout, tracking and quote specs | 2026-12-21 | Pass | 22 passed, desktop and mobile. Starting a payment is not covered: a production build only talks to the real Paystack, and with a made-up key it says nothing was charged. |
| Cloudflare runtime: Paystack webhook | 2026-12-21 | Pass | Unsigned or forged: 401. Wrong amount: flagged, order stays Awaiting payment. Right amount: Paid. Repeated: no change. |
| Cloudflare runtime: photo upload with Turnstile test keys, stored as WebP; request without a Turnstile token refused | 2026-12-21 | Pass | Local R2 and Images. |
| Cloudflare runtime: cron runs `/api/scheduled`; without the secret 401 | 2026-12-21 | Pass | |
| Merged with the free plan speed branch: 256 unit and database tests, lint, types, build with 195 saved pages, 22 browser tests plus photo upload, cron and webhook refusal on local workerd | 2026-12-21 | Pass | Request a part is left out of the saved pages (D-102). |
| Full E2E run on GitHub (pull request 1), including accounts.spec.ts | 2026-12-21 | Pass | 96 passed, 2 skipped, desktop and mobile. 256 unit and database tests passed. |
