# Phase 4 design: checkout, payments, quotes, tracking

Status: approved by the owner, 21 Dec 2026.
Screens 4, 5, 12, 13, 14. Tests C-07 to C-13 and C-18, plus the customer side of C-14, C-15 and C-17.

## Goal

A customer in Kenya can order on the website, see every charge before paying, pay with M-Pesa or card through Paystack, and follow the parcel. Items that cannot be priced automatically go to the store for a quote, and nothing is charged until the customer accepts it.

**Not in this phase:** admin screens (Phase 5: pricing a quote, updating a shipment, refunds, the Messages inbox), coupons, WhatsApp notifications, reviews.

**Must never happen:** an order marked Paid without Paystack's verified confirmation, a customer charged an amount they did not see, a paid order re-priced, or one customer seeing another's order.

## Owner decisions (21 Dec 2026)

1. Every order uses the same steps: Cart, Delivery & shipping, Payment, Confirm. The delivery and payment cards on screen 4 are left out.
2. No coupon box for now. The order keeps a discount amount (0) so coupons can be added later.
3. Q-14: when an account is deleted, its orders are kept without name, phone, email or address. Deletion waits while a paid order is not yet delivered or refunded. The lawyer confirms this before launch.
4. The owner adds Paystack test keys to the local `.env`.

## Customer flow

### Cart, `/ke/cart`
- Items with photo, price, quantity and remove. The summary shows the subtotal only and says shipping, duty and delivery are worked out in the next step.
- Prices and stock are refreshed from the server. A changed price, reduced stock or removed product is pointed out on the line.
- Open to visitors. Continuing asks them to sign in, then returns them to checkout with the cart intact.

### Delivery & shipping, `/ke/checkout/delivery`
- Choose a saved address, enter a new one, or pick up. A contact phone number is required. The town decides the zone and fee.
- If anything ships from Dubai, each shipping method shows its price and arrival dates. Methods over their weight limit cannot be chosen. The recommended method is preselected.
- The summary shows items, shipping with chargeable weight, import duty & VAT, clearing & handling, local delivery and total. Changing the town or method updates it from the server.
- A Nairobi-only cart has no shipping, duty or clearing lines. With pickup, the total is the item price and delivery shows FREE (C-07).
- A mixed cart is delivered together, with one delivery fee and the Dubai arrival dates.
- The "Your parcel's journey" card is titled "Delivery steps", because CLAUDE.md section 5 bans "journey".

### Payment, `/ke/checkout/payment/[order]`
- The order is created as Awaiting payment, with prices, charges, address, dates and exchange rate copied onto it.
- The customer picks M-Pesa or card and pays in Paystack's popup. The page then waits for confirmation from our server, not from the browser.
- If they cancel, the order stays Awaiting payment and can be retried here or from My orders (C-12).

### Confirm, `/ke/checkout/confirmed/[order]`
- Shows the order number, receipt, arrival dates and tracking link. The same details go by email and SMS. The cart is emptied.

### Quote requests
- An item needs a quote when it has no weight or box size, is marked quote required, is out of stock, exceeds the stock available, or no shipping method can carry it.
- If any item needs a quote, the whole order is submitted unpaid as Awaiting quote (C-10). The confirm page explains what happens next.
- Out-of-stock products get a "Request a quote" button. Today their buttons are disabled, which does not match flows.md.
- `/ke/quote/[token]` shows the quoted charges, arrival dates and expiry time, with Pay and Decline. After 48 hours, or once declined, it closes and nothing is charged (C-15).
- The link works without signing in, because it is sent privately to the customer who made the request.

### Tracking
- `/ke/track/[token]`: status and dates, first name and town only, no sign-in (C-18). It leaves out the phone number, address, prices and payment reference.
- `/ke/account/orders/[id]`: the same timeline plus charges, payment reference and address, for the owner of the order only.
- "Get updates" offers SMS and Email, in My account only. The glow around the current step on screen 14 is left out (CLAUDE.md section 5).
- The header's "Track order" link opens My orders.

### Request a part, `/ke/request-a-part`
- The form on screen 5, open to visitors. Up to 5 photos, 8 MB each, checked by content and re-encoded, which also strips location data. Photos are private because they may show a logbook.
- Protected by Turnstile and rate limits. Requests are stored for the admin's Messages inbox in Phase 5; until then an email goes to the store address.
- "We usually reply within [X] hours" is a Store setting, hidden while empty.

## Order and payment rules

| Status | Moves to |
| --- | --- |
| Awaiting quote | Awaiting customer approval (admin sends quote), Cancelled |
| Awaiting customer approval | Paid, Declined, Expired (48 h) |
| Awaiting payment | Paid, Cancelled |
| Paid | Packed in Dubai, Shipped, Arrived in Kenya, Customs cleared, Out for delivery, Delivered |

Nairobi-only orders go from Paid to Out for delivery to Delivered. One server function makes every status change and writes it to the order history.

- **Price hold:** 30 minutes, from the admin setting. A later retry recalculates the price and shows the new total before any payment. A sent quote keeps its price for 48 hours.
- **Paid:** set only after the webhook signature, amount, currency and reference match. Repeated events do nothing. The browser return and a scheduled check ask Paystack directly in case a webhook is missed, and use the same function.
- **Late payment:** if money arrives after the hold, the order is honoured at the amount paid.
- **Unusual payments:** a second payment on one order, a wrong amount, or a payment on a closed quote is recorded and flagged for staff. It never changes the order by itself.
- **Stock:** deducted when payment is confirmed, not when an item enters the cart. If the last unit has just sold, the paid order is flagged for staff to offer an alternative or refund, as flows.md says.
- **Notifications:** a failed SMS or email never undoes a payment. It is recorded and retried.

## Approaches considered

| Approach | Trade-off |
| --- | --- |
| **A. Create the order before payment and confirm by webhook (chosen)** | Every attempt is traceable, retry is simple, and a closed browser loses nothing. Leaves some unpaid orders. |
| B. Create the order only after payment | No unpaid orders, but money can arrive with no order to attach it to. |
| C. Paystack's full-page checkout instead of the popup | Slightly simpler, but the customer leaves the store. The popup is already the confirmed stack. |

## How it is built

- **New tables:** orders, order lines, order events, payment attempts, received webhook events, quotes, shipments, part requests and their photos. Money is stored in KES cents. Tracking and quote tokens are long and random.
- **Pricing:** checkout, payment and quotes all call the existing `src/server/pricing` module. No charge is calculated anywhere else.
- **Server modules:** `src/server/orders`, `src/server/payments`, `src/server/quotes`, `src/server/part-requests`.
- **Shared components:** Stepper, PriceSummary, OptionCard, OrderTimeline, ItemRow and PhotoUpload, built before the pages.
- **Cloudflare:** a private R2 bucket for photos, and a Cron Trigger for quote expiry, missed payments and message retries. An expired quote is also refused when opened, so it never depends on the timer.
- **Quotes before Phase 5:** the server function that prices and sends a quote is built and tested now. Phase 5 adds its screen.

## Testing

- Unit: quote rules, status changes, price hold, webhook signature, amounts, token pages.
- Database: duplicate webhooks, two buyers for the last unit, account deletion.
- Browser: C-07 to C-13 and C-18, desktop and mobile, against a simulated Paystack so CI needs no keys.
- With test keys: one M-Pesa and one card payment in Paystack test mode, success and cancel.
- Cloudflare runtime check (D-35), security check (CLAUDE.md section 9), and SEO check on Request a part. Cart, checkout, quote and tracking pages stay out of search engines.

## Build order

1. Tables, order rules and shared components
2. Cart, and Delivery & shipping
3. Payment, webhook and confirmation
4. Quotes
5. My orders, tracking and account deletion
6. Request a part
7. Full checks and documentation

## Needed from the owner

- Paystack test keys in `.env`, before step 3 is checked against Paystack.
- Before going live: Paystack live keys and webhook address, Turnstile keys, Resend and Africa's Talking keys.
