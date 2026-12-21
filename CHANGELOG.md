# Changelog

## 2026-12-21: Checkout, payments, quotes, tracking and part requests (Phase 4, D-95..D-102)
- Cart, delivery and shipping choice with every charge shown, payment by M-Pesa or card through Paystack, and order confirmation.
- Quote requests: pay or decline from a link that lasts 48 hours.
- My orders and a tracking link that needs no sign-in and shows only first name and town.
- Request a part form with private photos.
- Order messages by SMS and email. Payments tested against a simulated Paystack only.

## 2026-12-21: Public pages work on Cloudflare's free plan (D-93, D-94)
- Home, shop, category, vehicle, product, deals, laptops & phones and sign-in pages, and the filter links on them, are saved as files at deploy time and sent without starting Next.js.
- Typed search, combined filters, account, forms and checkout still need Next.js: one retry, then a "try again" page. They stay unreliable on the free plan.
- The site is redeployed every night just after midnight in Nairobi so delivery dates stay right.

## 2026-12-21: Phone fixes: dropdowns, filter chips, dark mode logo (D-91, D-92)
- Shop pages no longer slide sideways on phones when filters are applied.
- Dropdowns on phones are shorter, do not open the keyboard until the search box is tapped, and never scroll the page behind them.
- Applied filters: larger chips on their own line, with an instant response when tapped.
- Logo stays readable when a phone browser forces dark mode.
- My account menu no longer widens the page on phones; "Secured by Paystack" chip removed from the footer and the protection note from sign-in; the deploy workflow has the database address it needs during install.

## 2026-12-21: Storefront clean-up and make filter fix (D-79, D-80)
- Product cards: no tags and no "No reviews" text, tighter photo padding and corners, shorter on phones.
- Filter chips and applied-filter chips are smaller and scroll sideways on one line; form and checkbox labels and table cells never wrap.
- No bottom tab bar on phones. "Shop laptops" and "Shop phones" on one row; trust tiles removed from Laptops & phones.
- Product page: swipeable photos, plain price, description and specifications, Add to cart and Buy now. Payment logos and the delivery fee box are gone; the arrival estimate stays. "Often bought together" is a small sideways strip of thumbnails.
- Picking another make no longer hides its parts behind a saved vehicle: the vehicle is dropped and forgotten.

## 2026-12-21: Accounts (Phase 3, D-81..D-89; C-04..C-06)
- Sign in and create account (screens 8, 9): Google when its keys are set, email + password with email confirmation and forgot password, or phone + 6-digit SMS code (screen 10) with a resend timer. Customers return to the page they came from; the cart is kept.
- Five wrong codes or passwords lock entry for 15 minutes; SMS codes and attempts are rate-limited per number and per IP.
- My account (screen 11): My orders (empty until checkout), My garage (in step with Find parts), Wishlist, Addresses, Login & security (Google, password, phone, active devices with sign-out) and Privacy (correct details, download my data, delete my account).
- Header shows the customer's first name and wishlist count.
- Africa's Talking (SMS) and Resend (email) connected; without keys, codes and links go to the log in development only.
- Deploys now run from GitHub: every push to `main` that passes CI is migrated, built and deployed to Cloudflare automatically (D-90).

## 2026-12-21: Listing pages server-rendered on Cloudflare (D-78)
- Shop, Laptops & phones and Search now send their product lists in the page HTML on Cloudflare, so search engines see them. OpenNext's server bundle keeps function names (patched), which React needs to resume the prerendered page.

## 2026-12-21: Storefront polish (D-66..D-73)
- Dropdown lists always open on top of other content (portal, fixed position, open upwards when needed).
- Native scrollbars, number arrows and search clear buttons hidden across the site, desktop and mobile.
- Top bar shows the tagline "Quality parts. Trusted connections." instead of "Delivery across Kenya, Pay with M-Pesa or card".
- Trust tiles removed from home and product page.
- Mobile footer completed: Shop, Help and Company links, newsletter, contacts, Secured by Paystack.
- Product card redesigned: square photo, lighter two-line name, rating row, buttons that never wrap. Product page: smaller title, rating line, smaller description text, buttons on one line.
- Product photos: arrows, "1 of 4" count and scrolling thumbnails on phones too.
- Applied filters are listed above the results, each removable; "Filters (N)" on phones.
- Search and filter changes show "Searching…" / "Updating results…" with skeleton cards.

## 2026-12-20: First Cloudflare deploy
- Live (search engines blocked, D-43): https://pc4x4-store.kimanthidennis02.workers.dev
- Supabase project in Ireland (eu-west-1) instead of Frankfurt (D-18); 3 migrations applied, SAMPLE seed loaded. Hyperdrive and R2 cache bucket created.
- Fixes found on Cloudflare: Hyperdrive on the session pooler with 10 connections (two transaction poolers returned wrong rows) and the build on the transaction pooler (D-44); one Prisma client per Node process (D-64); postponed state stored uncompressed, pages went from 16 to 18 s to about 1 s (D-63). Deploy steps in D-65.
- Known issue: on Cloudflare, `/ke/shop`, `/ke/laptops-phones` and `/ke/search` log "Expected the resume to render <sc>" and their product list renders in the browser, not in the server HTML. Same build under `next start` is correct. Must be fixed before launch (SEO check: content visible without JavaScript).

## 2026-12-20: Client company profile merged (D-57..D-62)
- "Japanese" dropped from all copy; home title is now "4x4 spare parts in Kenya, from Dubai"; product badge says "Genuine".
- Page descriptions take the makes from the vehicle list (first four, then "and more") instead of a hard-coded list.
- Sample makes merged with the client's: Lexus LX570, Mazda BT-50, Mercedes-Benz G-Class W463, Ford Ranger PX, Suzuki Jimny JB74 added.
- New Store setting `tagline` ("Quality parts. Trusted connections.", SAMPLE) under the footer logo and as `slogan` in Organization data. Migration `20261220190000_store_tagline`.
- Phones are Samsung and Apple only: Tecno sample replaced by an iPhone 14; the seed removes the old row.
- New category "Gearboxes & transmission".
- Open: real contact details and social links (Q-12); Nairobi stock and pickup (Q-13).

## 2026-12-20: Phase 2 catalogue finished
- Proxy no longer loads Prisma (it broke every page on Cloudflare Workers): it fetches the catalogue route index from `/api/catalogue/routes` and keeps it for 60 s (D-42).
- Fixed: "Change vehicle" was undone by the page being left; filters and sort now navigate inside the app and drop empty fields; filter form rebuilt when the URL changes.
- Favicon and Apple touch icon from the logo; unknown country paths give a clean 404 everywhere.
- Decisions D-45 to D-56 recorded (in-memory filtering, minimum shipping charge, rounding, working days, quote items, selected vehicle storage, related items, laptops copy, newsletter in Phase 3).
- Tests: 86 unit, 3 database; e2e 48 passed and 4 skipped across desktop and mobile, each test run twice (C-01, C-02, C-03 Pass; C-08 partial).
- Screens 1, 2, 3, 6 and 7 Built. SEO report filled in; Lighthouse still to be measured.

## 2026-12-20: Phase 2 catalogue (in progress) and pre-launch noindex
- Catalogue pages: shop, category, product, laptops & phones, vehicles (list and model), deals and search, with filters, sort, pagination, breadcrumbs and JSON-LD. Product page has gallery, purchase panel, delivery estimate and fees. Cart and selected-vehicle Zustand stores.
- Unknown category, product or vehicle returns a real 404 through the proxy's route index (D-42).
- Pre-launch switch: whole site `noindex` and robots.txt disallows everything until `ALLOW_INDEXING=true` (D-43).
- Supabase connection through the session pooler (D-44).
- Tests: 89 unit tests pass; e2e 22 passed, 2 skipped; C-01 (mobile) and C-03 (desktop) failed in the full run and passed on rerun (flaky timing, see test-results).
- Screens 2, 3 and 7 are In progress; the SEO check and Lighthouse scores for them follow when Phase 2 is finished.

## 2026-12-20: Shared Dropdown component (D-39)
- New `Dropdown` (`src/components/ui/dropdown.tsx`): one button + listbox used for every dropdown. More than 6 options adds a search box that filters as you type; arrows, Enter, Escape, Tab and outside click handled; posts its value through a hidden input so it works in plain forms; `submitOnChange` for "Sort by".
- `Select` is now the labelled Dropdown (takes `options`); the header's category picker uses Dropdown. Style guide shows a searchable (8 makes) and a short (Sort by) example.
- Tests: 7 new Dropdown/Select tests; 30/30 unit tests pass.

## 2026-12-20: Owner answers before Phase 2
- Q-06, Q-10 and Q-11 answered (D-36 to D-38): Managers may edit shipping settings; the newsletter sign-up is kept and will be built with consent and double opt-in; no lifecycle diagram, flows.md text rules apply.
- Pricing basis D-40, D-41: duty on item + shipping (CIF); shown prices include VAT, checkout adds duty and VAT on the duty for Dubai items only.
- New rule D-39: one shared Dropdown component, searchable when it has more than 6 options.

## 2026-12-20: Phase 1, foundation
- Next.js 16.5 (React 19, TypeScript, Cache Components) with Tailwind v4 holding only the design tokens; Saira and Inter self-hosted.
- Shared components: Button/ButtonLink, Badge, StatusTag (no dots), Input, Select, Textarea, Toggle, Card, Container, SectionHeading, IconTile, FeatureTile, Icon set (fixed list), Logo, PaymentLogos, ProductCard.
- Layout: public header (top bar, search, account/wishlist/cart, category nav), mobile menu and tab bar, red "Can't find your part?" band, footer; admin shell with sidebar, top bar and page header.
- Routing: `/` redirects to `/ke`; country layout validates the country (404 otherwise); `/styleguide` component gallery (screen 0).
- Data: Prisma 7 schema and first migration (Better Auth tables with phone, 2FA and admin fields; rate limits; store settings per country; append-only audit log with trigger); SAMPLE seed.
- Auth: Better Auth configured (email + bcrypt, phone codes, TOTP 2FA, role map Owner/Manager/Sales/Stock, breached-password check); admin guard on the server plus a proxy redirect for signed-out visitors.
- Security headers (HSTS, nosniff, frame deny, referrer, permissions); robots.txt blocks admin, account, cart, checkout.
- Cloudflare: OpenNext config and wrangler.jsonc (R2 cache, Hyperdrive, Images); CI workflow.
- Cloudflare fixes found by running the build in Cloudflare's runtime: Prisma client generated for workerd (plus a Node client for scripts), bcrypt instead of Argon2, real 404 for unknown countries through the proxy, branded not-found page.
- Tests: 23 unit/DB tests and 14 e2e smoke tests passing; Cloudflare runtime check passing; A-12 passes.

## 2026-12-20
- Project set up as its own repo; flows document saved as `docs/flows.md`.
- Stack confirmed: React + Next.js on Cloudflare, Supabase Postgres (Frankfurt), Prisma, Better Auth, Zustand, Paystack, Resend, Africa's Talking.
- Code rules added: components first, DRY, no Claude attribution on commits.
- Design fixes (all 38 screens re-rendered): WhatsApp for questions only, "Become a partner" removed, "Cookie settings" link added, exchange-rate lock copy, SVG payment logos, Airtel Money removed, "Easy returns", "Fit checked by chassis no.".
- Docs created: `plan.md`, `screens.md`, `test-results.md`, `seo-report.md`, `decisions.md`.
