# Phase 4 Checkout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Customers order, pay through Paystack, accept or decline quotes, request parts and track parcels on the website.

**Architecture:** Orders are created before payment as a snapshot of server-calculated prices. One transition function owns every status change. One `confirmPayment` function is called by the webhook, the browser return and the scheduled check. Messages go through a database outbox so a failed SMS or email never affects a payment.

**Tech Stack:** Next.js 16 App Router, Prisma 7 on Postgres, Zustand, React Hook Form + Zod, Paystack (HTTPS, no SDK on the server), Cloudflare Workers, R2, Images, Cron Triggers, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-21-phase-4-checkout-design.md`

**Execution:** native, in this session, on branch `phase-4-checkout`. Nothing is pushed without the owner's word: a push to `main` deploys.

## Global Constraints

- Paystack only, channels `mobile_money` (M-Pesa) and `card`, currency `KES`. WhatsApp is for questions only.
- Money is an integer in KES minor units. All charges come from `src/server/pricing`.
- Quote links expire after 48 h. The price hold is `ShippingSettings.priceLockMinutes`.
- No middle dots, long dashes, status dots, glow, emoji or the word "journey" in the interface.
- Tokens from the Tailwind theme only. Every dropdown uses the shared `Dropdown` or `Select`.
- Zod schemas are shared between form and server action. Every action re-checks the session and ownership.
- Hand-formatted repo: never run prettier. No AI attribution on commits.

## Review Focus

- Double click on Pay, or two tabs: one order and one live payment attempt, not two. (Task 4)
- Cart holds a product that was since hidden or deleted: the line is shown as unavailable and checkout continues without it. (Task 2)
- Payment succeeds after the price hold or after the order was cancelled: money is never lost silently. (Task 4)
- Quote opened exactly at or after its expiry before the timer has run: it cannot be paid. (Task 5)
- Phone-only customer with no email: Paystack requires one, so payment still works and no email is sent. (Task 4)

---

### Task 1: Order tables and order rules

**Files:** Modify `prisma/schema.prisma`; create `prisma/migrations/20261221180000_orders/migration.sql`, `src/lib/orders/status.ts`, `src/server/orders/token.ts`, `src/server/orders/transition.ts`; test `tests/unit/order-status.test.ts`, `tests/db/orders.test.ts`.

**Interfaces (produces):**
- Tables: `Order`, `OrderLine`, `OrderEvent`, `Shipment`, `PaymentAttempt`, `PaymentEvent`, `Quote`, `Notification`, `PartRequest`, `PartRequestPhoto`; `StoreSettings.replyHours Int?`.
- `type OrderStatus` = `awaiting_quote | awaiting_approval | awaiting_payment | paid | packed | shipped | arrived | cleared | out_for_delivery | delivered | declined | expired | cancelled`.
- `canMove(from: OrderStatus, to: OrderStatus, shipsFromDubai: boolean): boolean`
- `orderNumber(seq: number): string` gives `4PC-10492`; `quoteNumber(seq: number): string` gives `Q-2041`.
- `newToken(): string`, 32 random bytes as base64url.
- `moveOrder(tx, { orderId, to, note?, actor? }): Promise<boolean>`: compare-and-set on the current status, writes an `OrderEvent`; false if the move is not allowed or another request won.

- [ ] Write unit tests: every row of the spec's status table is allowed; `paid` to `awaiting_payment`, `delivered` to anything, `expired` to `paid` are refused; Nairobi `paid` to `out_for_delivery` is allowed and `paid` to `packed` refused; Dubai the reverse.
- [ ] Run `pnpm vitest run tests/unit/order-status.test.ts`; expect missing module.
- [ ] Add the schema, migration and modules. Deleting a user sets `Order.userId` to null.
- [ ] Database test: two concurrent `moveOrder` calls to `paid` give exactly one true and one event.
- [ ] Run both test files; expect pass. Commit `feat(orders): order tables, status rules and history`.

### Task 2: Pricing additions and the server-side cart

**Files:** Modify `src/server/pricing/price.ts`; create `src/lib/schemas/checkout.ts`, `src/server/orders/basket.ts`; test `tests/unit/pricing.test.ts`, `tests/unit/basket.test.ts`.

**Interfaces (produces):**
- `PriceLine` gains `stockQty: number`. `needsQuote` is also true when `quantity > stockQty`, which covers out of stock.
- `noMethodAvailable(lines, rules): boolean`: true when no active method can carry the Dubai lines.
- `basketSchema`: `{ productId: uuid, quantity: 1..99 }[]`, 1 to 50 lines, unique product ids.
- `loadBasket(country, input): Promise<Basket>` with `lines: BasketLine[]` and `missing: string[]` (hidden, deleted or not sold in the country).
- `checkoutOptions(basket, zone, rules, today): CheckoutOptions` with each method's cost, date range and availability, `journey`, and `mode: "pay" | "quote"`.

- [ ] Tests: quantity over stock needs a quote; one quote line makes the whole basket `mode: "quote"`; Nairobi item with pickup totals the item price (C-07); 2.1 kg by air economy to Nakuru matches the sum of its lines (C-08); air to sea changes price and dates (C-09); a missing product is reported and left out.
- [ ] Run, see them fail, implement, run again. Commit `feat(pricing): stock-aware quotes and checkout options`.

### Task 3: Shared components, cart and delivery pages

**Files:** Create `src/components/ui/{stepper,option-card,link-copy}.tsx`, `src/components/orders/{item-row,price-summary,order-timeline}.tsx`, `src/components/checkout/{cart-view,delivery-form}.tsx`, `src/stores/checkout-store.ts`, `src/app/[country]/(store)/cart/page.tsx`, `src/app/[country]/(store)/checkout/{actions.ts,delivery/page.tsx}`; modify `src/lib/paths.ts`, `src/lib/route-index.ts`, `src/components/product/purchase-panel.tsx`, product card; test `tests/unit/components.test.tsx`, `tests/e2e/checkout.spec.ts`.

**Interfaces (produces):**
- `Stepper({ steps, current })`, `OptionCard({ name, value, checked, disabled, onSelect, children })`, `PriceSummary({ rows, totalMinor, arrives? })`, `ItemRow({ item, trailing })`.
- `routeExists` accepts `/checkout/delivery`, `/checkout/payment/<id>`, `/checkout/confirmed/<id>`, `/quote/<token>`, `/track/<token>`, `/account/orders/<id>`, `/cart`, `/request-a-part`.
- Actions `refreshCart(country, basket)`, `quoteDelivery(country, basket, zoneId, methodCode?)`, `placeOrder(country, input): Promise<PlaceOrderResult>` with `{ ok: true, orderId, mode }`.
- `deliverySchema`: address id, or new address (reuses `addressSchema` fields), or pickup; `phone: kenyanPhone`; `methodCode?`; `requestId: uuid`, unique on `Order` so a double submit returns the same order.

- [ ] Component tests for each component's roles and disabled state; route tests for the new paths and a 404 for `/ke/checkout/nope`.
- [ ] Browser tests C-07, C-08, C-09, C-10 (submitted as Awaiting quote, no payment), and sign-in midway keeps the cart.
- [ ] Implement the components, then pages. Out-of-stock buttons read "Request a quote". Run all; expect pass.
- [ ] Commit `feat(checkout): cart, delivery and shipping with final prices (C-07..C-10)`.

### Task 4: Paystack payment and confirmation

**Files:** Create `src/server/payments/{paystack,signature,start,confirm}.ts`, `src/app/api/paystack/webhook/route.ts`, `src/server/notifications/{outbox,messages}.ts`, `src/components/checkout/pay-panel.tsx`, `checkout/payment/[order]/page.tsx`, `checkout/confirmed/[order]/page.tsx`, `tests/support/fake-paystack.ts`; test `tests/unit/paystack.test.ts`, `tests/db/payments.test.ts`, `tests/e2e/checkout.spec.ts`.

**Interfaces (produces):**
- `validSignature(rawBody: string, header: string | null, secret: string): Promise<boolean>`: HMAC-SHA512 hex, constant-time.
- `startPayment(orderId, channel: "mobile_money" | "card"): Promise<StartResult>`: reuses a live attempt, re-prices when the hold has passed and returns `{ kind: "price_changed", totalMinor }` instead of charging.
- `confirmPayment(charge: VerifiedCharge): Promise<"paid" | "duplicate" | "flagged" | "unknown">`: in one transaction locks the order, checks reference, amount and currency, moves to `paid`, deducts stock, queues messages.
- `queueNotification(tx, message)`, `sendPending(limit)`.
- `PAYSTACK_API_URL` overrides the address in tests only; ignored when `NODE_ENV` is production unless it is `https://api.paystack.co`.

- [ ] Unit tests: good, altered, empty and missing signatures; wrong currency or amount is flagged.
- [ ] Database tests: the same event twice deducts stock once; two orders for the last unit are both paid and the second has `needsAttention`; a payment on a cancelled order is flagged; a second payment on a paid order is flagged; a late payment at the attempt's amount is honoured; two `startPayment` calls give one live attempt.
- [ ] Browser tests C-11 (Paid only after the webhook), C-12 (cancel, still Awaiting payment, retry works), C-13 (altered browser prices do not change the charge), and a phone-only customer.
- [ ] Implement; run all; expect pass. Commit `feat(payments): Paystack M-Pesa and card, verified webhook (C-11..C-13)`.

### Task 5: Quotes and scheduled work

**Files:** Create `src/server/quotes/{send,respond,expire}.ts`, `src/app/[country]/quote/[token]/page.tsx`, `src/components/checkout/quote-actions.tsx`, `src/server/scheduled.ts`, `worker.ts`, `src/app/api/scheduled/route.ts`; modify `wrangler.jsonc`; test `tests/db/quotes.test.ts`, `tests/e2e/quotes.spec.ts`.

**Interfaces (produces):**
- `sendQuote({ orderId, lines, shippingMinor, dutyVatMinor, clearingMinor, deliveryMinor, arrives, actor })`: requires a staff actor with the `quote:send` permission, writes the audit log, sets `expiresAt` to 48 h later.
- `quoteState(quote, now): "open" | "paid" | "declined" | "expired"`; expiry is `now >= expiresAt`.
- `runScheduled(now): Promise<ScheduledReport>`: expires quotes, verifies pending attempts older than 5 minutes, sends pending messages. The route needs `Authorization: Bearer $CRON_SECRET`.

- [ ] Database tests: Sales role refused; a paid order cannot be re-priced; expired exactly at 48 h; decline closes with nothing charged and is logged; a payment started before expiry and finished just after is flagged, not lost.
- [ ] Browser tests: pay and decline from the link, signed out (customer side of C-14, C-15).
- [ ] Implement; check the cron with `wrangler dev --test-scheduled`. Commit `feat(quotes): pay or decline a quote, 48 h expiry (C-14, C-15 customer side)`.

### Task 6: My orders, tracking and account deletion

**Files:** Create `src/server/orders/{queries,timeline,anonymise}.ts`, `track/[token]/page.tsx`, `account/orders/[order]/page.tsx`; modify `account/page.tsx`, `account/actions.ts`, `api/account/export/route.ts`, header link; test `tests/unit/timeline.test.ts`, `tests/db/orders.test.ts`, `tests/e2e/tracking.spec.ts`.

**Interfaces (produces):**
- `buildTimeline(order, rules, now): TimelineStep[]` with done dates and estimated ranges, recalculated from the last finished step.
- `getTrackedOrder(token): Promise<PublicTracking | null>`: its type holds only first name, town, items, method, carrier, tracking number and steps.
- `getMyOrder(userId, orderId)`, `listMyOrders(userId)`, `anonymiseOrders(tx, userId): Promise<{ blocked: boolean }>`.

- [ ] Tests: the public result contains no phone, address, email, price or payment reference (C-18); another customer's order gives not found; a shipped step shows carrier, number and moved dates (C-17 display); deletion is refused with a paid undelivered order and otherwise keeps amounts without personal details, including in messages.
- [ ] Implement; run; expect pass. Commit `feat(orders): My orders and tracking link (C-18)`.

### Task 7: Request a part

**Files:** Create `src/lib/schemas/part-request.ts`, `src/server/part-requests/{create,photos,turnstile}.ts`, `request-a-part/{page.tsx,actions.ts}`, `src/components/forms/{part-request-form,photo-upload}.tsx`; modify `src/server/auth/limits.ts`, `wrangler.jsonc`, `src/app/sitemap.ts`; test `tests/unit/part-request.test.ts`, `tests/e2e/request-part.spec.ts`.

**Interfaces (produces):**
- `partRequestSchema`; limits: 5 photos, 8 MB each, JPEG, PNG, WebP or HEIC judged by leading bytes.
- `storePhoto(file): Promise<StoredPhoto>`: re-encodes to WebP through the `IMAGES` binding and saves to the private `PRIVATE_UPLOADS` bucket.
- `partRequestsPerIp: { max: 5, windowSeconds: 3600 }`.

- [ ] Tests: a script renamed to `.jpg` is refused; a sixth photo and a 9 MB photo are refused; a failed Turnstile check is refused; without Turnstile keys the form works in development and is closed in production.
- [ ] Implement; run; expect pass. Commit `feat(parts): request a part form with private photos`.

### Task 8: Full check and documentation

- [ ] `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e`.
- [ ] Run checkout, webhook, photo upload and cron in Cloudflare's runtime (D-35).
- [ ] With the owner's test keys: M-Pesa and card, success and cancel, in Paystack test mode.
- [ ] Compare each page with screens 4, 5, 12, 13, 14 at desktop and phone width.
- [ ] Security check (CLAUDE.md 9) and SEO check on `/ke/request-a-part`; private pages `noindex` and not in the sitemap.
- [ ] Update `docs/{flows,screens,test-results,seo-report,decisions,plan}.md`, `CHANGELOG.md`, `.env.example`; close Q-14.
- [ ] Commit `docs: Phase 4 results and decisions`.
