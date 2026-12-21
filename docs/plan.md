# Build plan

Status: **approved 20 Dec 2026**. Phase 1 (foundation) built 20 Dec 2026. Phase 2 (catalogue) built 20 Dec 2026. Phase 3 (accounts) built 21 Dec 2026; Google, Africa's Talking and Resend keys still needed for live sign-in. Phase 4 (checkout) built 21 Dec 2026 on branch `phase-4-checkout`; final checks are listed in docs/test-results.md.
Screens, routes and test IDs per screen: `docs/screens.md`. Rules: `CLAUDE.md`, `docs/flows.md`.

## Summary

1. Online store for Kenya (KES): genuine and aftermarket 4x4 parts, plus laptops and Samsung and Apple phones, shipped from Dubai or held in Nairobi.
2. Every charge is calculated at checkout from admin shipping rules, so the total is final. Only quote requests are priced later (48 h pay or decline link).
3. Paystack only (M-Pesa, card). Orders only on the website; WhatsApp is for questions.
4. Customers: Google, email, phone code sign-in; garage; order tracking; verified reviews.
5. Admin: staff only, 2FA, four roles enforced on the server, audit log no one can edit, 30 min idle sign-out.
6. Content: blog, FAQs and versioned legal pages in one editor; SEO and AI-answer-first writing.
7. Privacy: nothing beyond necessary cookies until consent (Kenya Data Protection Act).
8. Built country-ready (`/ke/`) for Uganda and Tanzania later.
9. Code: React + Next.js on Cloudflare, Supabase Postgres in Ireland (eu-west-1), components first, DRY.

## Phases

Each phase ends with tests, SEO check, security check, docs updated and a commit (CLAUDE.md section 7).

| Phase | What | Screens | Test IDs |
| --- | --- | --- | --- |
| 1. Foundation | Next.js on Cloudflare (OpenNext), Tailwind tokens, Saira + Inter, **component library from the style guide**, public header/footer and admin shell, `/ke/` routing, Prisma schema on Supabase, Better Auth wiring, seed data marked SAMPLE, CI (lint, typecheck, Vitest, Playwright). | 0, layout parts of all | Component tests |
| 2. Catalogue | Products, vehicles and fitment, search (incl. OEM numbers), selected vehicle (Zustand), shop and vehicle pages, laptops & phones filters, product page. **Shared pricing and delivery-estimate module** (chargeable weight, duty, clearing, local delivery, Sundays and holidays skipped), used by every later phase. | 1, 2, 3, 6, 7 | C-01, C-02, C-03 |
| 3. Accounts | Google, email + password, phone + SMS code; lockouts and rate limits; My account (orders, garage, security, privacy rights). | 8, 9, 10, 11 | C-04, C-05, C-06 |
| 4. Checkout | Cart (Zustand), delivery and shipping methods, final price summary, Paystack M-Pesa and card, webhook, quote requests, pay-a-quote page, request a part, order tracking. | 4, 5, 12, 13, 14 | C-07 to C-13, C-18 |
| 5. Admin | Staff sign-in with 2FA and domain SSO, roles, sessions, audit log, overview, orders and order detail, shipment updates, send quote, refunds with fresh 2FA, products and add product, messages (chat + email), payments, shipping settings. | A0 to A10 | A-01 to A-07, A-12, C-14 to C-17 |
| 6. Content | Tiptap editor with server sanitising, blog list and article, FAQs, legal pages with versions, reviews and moderation. | 15, 16, 17, 18, 21, A11 to A14 | A-08 to A-11, C-19, C-20 |
| 7. Launch readiness | Cookie banner and settings, consent-gated analytics, admin analytics, SEO hardening (sitemap, JSON-LD, Lighthouse), security review, full test-plan run on Android Chrome, iPhone Safari, desktop Chrome and Edge. | 19, 20, A15 | C-21, C-22, all |

## Accounts and keys needed from you

Keys go in Cloudflare secrets and a local `.env` that is never committed.

| Service | What I need | When | Notes |
| --- | --- | --- | --- |
| Domain | The domain name (e.g. 4x4partsconnect.co.ke) with DNS on Cloudflare | Phase 1 | Needed for email, OAuth and Paystack callbacks |
| Cloudflare | Account, Workers Paid plan (about $5/month); I create R2, Hyperdrive, Turnstile | Phase 1 | Add me via an API token scoped to the account |
| Supabase | Project in Ireland (eu-west-1), created 20 Dec 2026, Pro plan (about $25/month) for daily backups; pooled and direct connection strings | Phase 1 | |
| Google Cloud | OAuth client ID and secret (customer sign-in) | Phase 3 | Consent screen with the store name and logo |
| Africa's Talking | Username, API key, approved sender ID | Phase 3 | Sender ID approval can take days: start now |
| Resend | API key, domain verified (DNS records) | Phase 3 | For password reset, receipts, quotes |
| Paystack | Kenyan business account, test keys now, live keys before launch, M-Pesa channel enabled | Phase 4 | Business verification (KYC) can take days: start now |
| Plausible | Site added (or GA4 if you prefer) | Phase 7 | |

## Waiting on you

- Approve this plan (or change it) to start Phase 1.
- Q-08: screens not designed yet (admin Customers, admin general Settings, admin Legal pages list). Build them from the existing admin components without a design, or design them first?
- Q-09: do you have Google Workspace on the company domain for staff SSO? If not, staff use email + password + 2FA only.
