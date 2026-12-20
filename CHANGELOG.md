# Changelog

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
