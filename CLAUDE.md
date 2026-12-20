# 4x4 Parts Connect — project rules for Claude Code

You are building the 4x4 Parts Connect online store and its admin dashboard. Read this file before every task and follow it exactly.

## 1. What the business is

- Online store in **Kenya (KES)** selling genuine and aftermarket **4x4 parts** (Toyota, Lexus, Nissan, Mitsubishi, Mazda, Mercedes-Benz, Ford, Suzuki and more), plus **laptops** and **phones (Samsung and Apple only)**. Never call the parts "Japanese".
- Stock is sourced and shipped from **Dubai**; some items are held in Nairobi.
- Built so more countries (Uganda, Tanzania) can be switched on later without a rebuild.

## 2. Sources of truth (in this order)

1. `docs/flows.md`: system flows, business rules, security checklist, test plan (exported from the flow document).
2. `design/screens/*.png`: 38 approved screen designs. Match layout, spacing, colours and copy.
3. This file.

If the designs and `docs/flows.md` disagree, `docs/flows.md` wins; note the difference in `docs/decisions.md`.
If something is missing or unclear, **ask me before building it**. Don't invent features, prices, numbers or legal text.

## 3. Business rules (never break these)

- **Payments:** Paystack only, **M-Pesa and card**. No Airtel Money, bank transfer or pay on delivery.
- **Orders are placed only on the website.** WhatsApp is for questions only: no "Order via WhatsApp" anywhere.
- **Prices are final at checkout.** Every charge (items, shipping from Dubai by chargeable weight, import duty & VAT, clearing & handling, local delivery) is calculated from rules the admin sets in Shipping settings. Paid orders can never be re-priced.
- **Quotes:** only quote requests (no weight, bulky/heavy, out of stock) are priced by the admin after submission. The customer pays the quote or declines; nothing is charged before they pay. Quote links expire after 48 h.
- **Refunds** follow the Returns & Refunds policy terms and go back through Paystack to the same M-Pesa number or card. They need a fresh 2FA code and are written to the audit log.
- **Sign-in order:** 1) Continue with Google, 2) email + password, 3) phone + SMS code.
- **Cookies:** banner offers **Customise**, **Necessary only**, **Accept all**. No separate Reject button. Analytics and marketing scripts load only after consent.
- **Delivery estimates** (date ranges) are shown on the product page, at checkout, in confirmations and on tracking: Dubai dispatch + transit for the method + Kenya clearing + local delivery, skipping Sundays and public holidays.
- **Reviews:** verified buyers only; nothing is published without admin approval.
- **Admin:** staff-only, 2FA required, role permissions (Owner, Manager, Sales, Stock) enforced on the server, auto sign-out after 30 min idle, audit log that no one can edit.

## 4. Design system (use these exact values)

**Colours**
| Token | Hex | Use |
| --- | --- | --- |
| red-600 (brand) | #E1000B | Primary buttons, sale prices, highlights |
| red-700 | #B00009 | Hover/pressed red |
| red-50 | #FDE8E8 | Icon tiles, soft highlights |
| black-950 | #0A0A0A | Top bar, footer, admin sidebar |
| black-900 | #141414 | Nav bar, secondary buttons, main text |
| gray-700 | #374151 | Body text |
| gray-500 | #6B7280 | Secondary text |
| gray-300 | #D1D5DB | Borders, inputs |
| gray-100 | #F3F4F6 | Page background |
| white | #FFFFFF | Cards, header |
| green-700 | #15803D | In stock / success text |
| green-500 | #1FAF55 | WhatsApp (questions only) |
| amber-700 | #B45309 | Low stock / warnings |

**Type:** headings and prices in **Saira** (ExtraBold 800 / Bold 700); body and UI in **Inter**. Scale: Display 60/62, H1 40/46, H2 28/34, H3 20/26, Price 20, Body L 18/28, Body 16/24, Body S 14/20, Label 12/16, Overline 13 with +14% letter-spacing.
**Spacing:** 4, 8, 12, 16, 20, 24, 32, 48, 64. **Radius:** 4, 8, 12, 18, pill only for filter chips.
**Layout:** desktop content max 1280px, 32px side margins; mobile 16px margins; product grids 4 columns desktop, 2 mobile.
**Logo:** full-colour on white, white version on black. Files in `design/logo/`.

## 5. Visual rules: no "AI look"

Do **not** use any of these, even if a library or template includes them:
- Middle-dot separators between words or names ("Toyota · Nissan"). Use commas, line breaks or spacing.
- Status pills with a coloured dot ("● Paid", "● We're open", "● Your order is ready"). Status tags are plain text on a flat, square-ish tag (radius 4px), no dot.
- Pulsing, glowing, breathing or blinking elements; animated badges; typing indicators; shimmer loaders on content that is already there.
- Sparkles, stars-as-magic, wand or "AI" icons, emoji in the interface.
- Gradient glows, glassmorphism, neon borders, coloured left-border cards, blob backgrounds.
- Carousel/slider dot indicators. Use arrows or nothing.
- Decorative notification dots with no number.
- Copy that sounds generated ("Unlock", "Elevate", "Seamless", "Supercharge", "journey"). Write plain, specific English for Kenyan customers.

Allowed motion: simple hover colour changes and a 150–200 ms fade for menus and modals. Respect `prefers-reduced-motion`.

## 6. Stack (confirmed 20 Dec 2026)

**Frontend**
- **React 19 + Next.js (App Router) + TypeScript**, server-rendered pages for SEO.
- **Zustand** for client state only (cart, selected vehicle, cookie-consent panel, checkout step). Server data comes from Server Components and server actions, never duplicated in a store.
- **Tailwind CSS v4** with the tokens in section 4 as the only colours, sizes and radii.
- **React Hook Form + Zod**. One Zod schema per form, shared by client and server.

**Platform**
- **Cloudflare**: Next.js on Workers via `@opennextjs/cloudflare`; **R2** for images (re-encoded to WebP/AVIF on upload with the Cloudflare Images binding); **Turnstile** CAPTCHA; **WAF** rule for the "admin only from Kenyan IPs" option; **Cron Triggers** for 48 h quote expiry and scheduled blog posts; **Hyperdrive** to the database.
- **Supabase** (Ireland, eu-west-1; see D-18): Postgres only (Pro plan for daily backups and point-in-time restore). Supabase Auth and Storage are not used. Access is checked on the server in our code.
- **Prisma** with the Postgres driver adapter (Workers-compatible).
- **Resend** for email, templates built with React Email from shared components.
- **Africa's Talking** for SMS codes and order updates.

**Auth: Better Auth**
- Customers: Google (first), email + password (bcrypt cost 11, 8 to 64 characters, breached-password check), phone + 6-digit SMS code (10 min expiry, 5 tries then a 15 min lock).
- Staff: email + password or Google Workspace limited to the company domain; TOTP 2FA required (SMS backup, one-time backup codes); roles Owner, Manager, Sales, Stock; database sessions with 30 min idle sign-out, active sessions list and remote sign-out; trusted device 30 days.

**Payments and content**
- **Paystack** (M-Pesa + card), inline popup; webhook HMAC-SHA512 verified, amount and reference checked, duplicate events ignored.
- **Tiptap** for blog and pages, sanitised on the server before saving and before rendering.
- Consent-gated analytics (Plausible, or GA4 if you ask), loaded only after consent.
- Admin served under `/admin`, `noindex`, blocked in robots.txt.

**Tests:** Vitest for logic (pricing, delivery dates, permissions), Playwright for the test-plan IDs in `docs/flows.md`.

## 6a. Code rules (never break these)

- **Components first.** Build the shared UI components (Button, Badge, StatusTag, Input, Select, Card, ProductCard, PriceSummary, Stepper, AdminTable, PageHeader, and so on) in `src/components/` before building the pages that use them. Pages compose components; they don't restyle them.
- **DRY.** No copy-pasted markup, styles, schemas or logic. Shared code lives in one place:
  - Pricing, chargeable weight and delivery dates live in one server module, used by the product page, checkout, quotes and tracking.
  - Role permissions are one map, checked by one server helper.
  - Zod schemas are shared between forms and server actions.
  - Tokens are defined only in the Tailwind theme.
  If you write the same thing twice, extract it.
- **Zustand** stores are small, one per concern, in `src/stores/`.
- **Commits:** no Claude or AI attribution. No `Co-Authored-By: Claude`, no "Generated with" lines.

## 7. How to work: every task

1. Restate the task and list the screens and rules from `docs/flows.md` it touches. Ask if anything is unclear.
2. Build it to match the screen design and the rules above.
3. Write or update tests for the matching cases in the test plan (IDs like C-08, A-04).
4. Run the **SEO check** (section 8) on every public page you created or changed.
5. Run the **security check** (section 9) on anything touching auth, payments, admin, uploads or user content.
6. **Update the documentation** (section 10). A task is not finished until the docs are updated.
7. Commit with a clear message, e.g. `feat(checkout): Dubai shipping methods and final price summary (C-07..C-10)`.
8. Report back: what you built, test results, SEO results, doc changes, open questions.

## 8. SEO check (every public page, every rebuild)

- [ ] Server-rendered HTML; main content visible without JavaScript.
- [ ] One `<h1>`; logical H2/H3 order.
- [ ] Unique `<title>` (≤ 60 chars) and meta description (≤ 155 chars), editable in admin where the page is content-managed.
- [ ] Clean, lowercase, hyphenated URL; canonical tag set.
- [ ] Structured data (JSON-LD) valid for the page type: Organization, LocalBusiness, Product + Offer (price in KES, availability), BreadcrumbList, Article, FAQPage, AggregateRating (approved reviews only).
- [ ] Every image has meaningful `alt` text, explicit width/height, modern format (WebP/AVIF), lazy-loaded below the fold.
- [ ] Internal links: product ↔ vehicle pages ↔ blog articles.
- [ ] Open Graph and Twitter card tags.
- [ ] Page included in the XML sitemap (or deliberately excluded: account, cart, checkout, admin).
- [ ] Mobile Lighthouse: Performance ≥ 90, SEO = 100, Accessibility ≥ 95. Record the scores in `docs/seo-report.md`.
- [ ] `hreflang` and `/ke/` country path ready for later countries.

## 9. Security check

- [ ] HTTPS, HSTS, secure HttpOnly SameSite cookies.
- [ ] Server-side permission check on every request (customers see only their own data; staff only what their role allows).
- [ ] Totals recalculated on the server at payment time; the browser's total is never trusted.
- [ ] Paystack webhook signature verified; duplicate events ignored.
- [ ] Rate limits on sign-in, SMS codes, request-a-part, reviews; lockout after 5 failed attempts.
- [ ] Rich text and reviews sanitised (no script injection); uploads type/size checked.
- [ ] Sensitive admin actions require a fresh 2FA code and write to the audit log.
- [ ] No secrets in code; use environment variables.

## 10. Documentation: update after every finished task

Keep these files current. Never leave them out of date:
- `docs/flows.md`: change it whenever a rule or flow is implemented differently or clarified (and ask me first if it changes a business rule).
- `docs/screens.md`: table of all 38 screens with status (Not started / In progress / Built / Tested), route, and the test IDs covered.
- `docs/test-results.md`: each test ID, date run, Pass/Fail, notes.
- `docs/seo-report.md`: each public route, Lighthouse scores, structured data checked, issues.
- `docs/decisions.md`: any choice you made that isn't in the docs, with the reason.
- `CHANGELOG.md`: dated entry for every finished task.

## 11. Placeholders

Prices, shipping rates, duty %, phone numbers, emails and legal text in the designs are examples. Build them as admin-editable settings or seeded sample data marked `SAMPLE`; never hard-code them. Legal pages must show "Template, pending legal review" until I confirm a lawyer has approved them.
