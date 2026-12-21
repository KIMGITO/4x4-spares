# 4x4 Parts Connect – System flows, requirements & test plan

Dec 20, 2026 · @kim

## Overview

4x4 Parts Connect is an online store that sells genuine and aftermarket 4x4 parts (Toyota, Lexus, Nissan, Mitsubishi, Mazda, Mercedes-Benz, Ford, Suzuki and more), laptops, and Samsung and Apple phones to customers in Kenya, with stock sourced and shipped from Dubai. The site launches in Kenya (KES) and is built so new countries (Uganda, Tanzania) can be switched on later without a rebuild.

This document is the single reference for how every part of the system should behave. Developers build from it, testers verify against it, and the owner signs off with it.

### Who uses the system

| Role | Where they work | What they can do |
| --- | --- | --- |
| Visitor | Public website | Browse, search by vehicle, read blog and FAQs; choose cookies: “Necessary only” or “Accept all” |
| Customer | Website + My account | Sign in with Google or phone code, order, pay, approve quotes, track shipments, write reviews |
| Owner | Admin | Everything, including team, security, refunds and payouts |
| Manager | Admin | Orders, products, prices, content, refunds; no team or security settings |
| Sales | Admin | Orders, messages, customers; no prices or refunds |
| Stock | Admin | Orders (packing), products and stock; no prices or refunds |

### Screen index

| Area | Screens |
| --- | --- |
| Store | Home, Shop (parts), Laptops & phones, Product, Cart & checkout, Request a part, Order tracking |
| Content | Blog list, Blog article, FAQs, Legal pages (Terms, Privacy, Cookies, Returns, Shipping), Cookie banner & preferences |
| Customer account | Sign in (desktop + mobile), Verify code, My account (orders, garage, security), Write a review |
| Admin | Sign in with 2FA, Overview, Orders, Order detail, Send quote, Products, Add product, Messages, Payments, Shipping settings, Blog posts, Blog editor, FAQs, Reviews, Analytics, Security & team |

All screens are in the Figma file *4x4 Parts Connect – Website Design*. Prices, names, order numbers and M-Pesa codes on the screens are examples.

## Customer flows

A customer can browse and build a cart without an account, but must sign in to pay, track orders or write reviews.

### Find a part or device

1. Customer enters **make, model, year** (or chassis number) in “Find parts that fit your 4x4”, or types in the search bar (part name, part number, vehicle, laptop or phone model).
2. Results show only items marked as fitting that vehicle; the chosen vehicle stays selected across pages until changed.
3. Laptops & phones are filtered by type, brand, condition (new / ex-UK), RAM, storage and price. Phones are Samsung and Apple (iPhone) only.
4. A signed-in customer can save vehicles to **My garage**; the shop then pre-filters to the selected vehicle.
5. If nothing fits, the customer uses **Request a part** or WhatsApp (see below).

### Product page

1. Shows price, stock status, “fits these vehicles” (parts) or specifications (devices), warranty and photos.
2. Shows a **delivery estimate** for the customer’s town and each shipping method, e.g. “Arrives 2–5 Jan by air”, calculated from the rules in *Shipping & pricing rules*.
3. Shows customer reviews (approved only) with the average rating and count.
4. Actions: Add to cart and Buy now. Every order is placed on the website; WhatsApp is for questions only, never for ordering.

### Sign in and create account

1. **Continue with Google** (first option): Google confirms identity; the store creates the account on first sign-in using name and email only.
2. **Email + password** (second option), with “Forgot password” by email link.
3. **Phone + SMS code** (third option): customer enters +254 number → receives 6-digit code → enters code → signed in. Codes expire after 10 minutes; 5 wrong tries lock code entry for 15 minutes.
4. Sign-in is offered at checkout without losing the cart.

### Checkout

1. **Cart** - quantities, remove items. *(Coupon codes left out for now, D-95.)*
2. **Delivery** - address or pickup, then **shipping method** (Air express, Air economy, Sea freight, or Already in Nairobi stock). Each method shows its price and an arrival date range.
3. **Price check** - the order summary shows every charge separately: items, international shipping (by weight), import duty & VAT, clearing & handling, local delivery. All of these come from the rules the admin has set, so the total at checkout is the final price.
4. If every item has a set price → customer pays now.
5. If any item is a **quote request** (no weight, heavy/bulky, or not in stock) → customer submits the request **without paying**; the admin prices it; the customer gets a link to **pay the quote** or decline.
6. **Payment** - through **Paystack** only: M-Pesa (customer enters PIN on their own phone) or card. No Airtel Money, bank transfer or pay on delivery for now.
7. **Confirmation** - order number, receipt, and the tracking link.

### Pay a quote

1. Only quote requests get a price after ordering; every other order is priced in full at checkout and that price is final.
2. The admin prices the quote (items, shipping, duty, handling) in the order screen and sends it.
3. Customer receives SMS/email with the quoted total, what it includes, the delivery estimate, and a **Pay now** / **Decline** link valid for 48 hours.
4. Pay now → normal Paystack payment. Decline or no reply in 48 hours → the request closes; nothing was charged.
5. Refunds for paid orders (cancellations, returns, items unavailable) follow the terms in the Returns & Refunds policy, not a fixed rule.

### Track an order

1. Customer opens **My account → My orders** or the tracking link (no sign-in needed for the link; it shows no personal details beyond first name and town).
2. Timeline: Order placed → Paid → Packed in Dubai → Shipped (airline/vessel + tracking number) → Arrived in Kenya → Customs cleared → Out for delivery → Delivered.
3. Each step shows its date; future steps show the estimated date. If an estimate slips, the new date is shown with a short reason and the customer is notified.

### Request a part

Customer fills vehicle, chassis number, part, photos and WhatsApp number → admin gets it in **Messages** → admin replies with a quote or a product link → customer pays through the normal checkout.

### Write a review

1. Only customers with a delivered order for that product can review it (“Verified purchase”).
2. Star rating (1–5), title, text, optional photos.
3. Reviews appear only after admin approval.

## Shipping & pricing rules

Every price is calculated automatically from rules the admin sets, so the total shown at checkout, broken down charge by charge, is the final price; only quote requests are priced by hand after ordering. Rates below are set by the owner in **Admin → Settings → Shipping** and can change at any time; the values in brackets are placeholders, not real rates.

*Diagram: No order ships until the customer has paid the confirmed price (order lifecycle · quote, approval, payment, shipping)*

The order cannot reach packing without a paid price; a declined or expired quote simply closes, with nothing charged.

### Shipping methods

| Method | Used for | Price basis | Delivery estimate shown to customer |
| --- | --- | --- | --- |
| Already in Nairobi stock | Items held locally | Local delivery fee only | Nairobi same/next day; other towns 1–3 days |
| Air express | Small, urgent items | Rate per kg × chargeable weight \[set by admin\] | Dispatch time + flight + clearing + local leg \[e.g. 5–8 working days\] |
| Air economy | Most parts, laptops, phones | Lower rate per kg \[set by admin\] | \[e.g. 8–14 working days\] |
| Sea freight | Heavy or bulky parts (engines, gearboxes, body panels) | Rate per cubic metre or per item \[set by admin\] | \[e.g. 4–7 weeks\] |
| Quote required | Anything without a weight, out of stock in Dubai, or over the weight limit | Admin enters the price manually | Admin enters the estimate with the quote |

### How the total is calculated

Order total = items + international shipping + import duty & VAT (estimate) + clearing & handling + local delivery − discounts.

- **Chargeable weight** = the greater of actual weight and volumetric weight (L × W × H in cm ÷ the divisor the carrier uses, set by admin). Every product must store weight and box size; without them the item becomes *quote required*.
- **Import duty & VAT are calculated from the duty % per category set by admin and included in the final price; any difference at customs is absorbed by the business, not charged to the customer.** Clarified 20 Dec 2026 (decisions D-40, D-41): duty = duty % × (item price + its share of the shipping from Dubai); the line adds VAT % on that duty; shown product prices already include VAT; Nairobi-stock items have no duty line.
- **Laptops and phones** carry their own duty % and any device-specific fees as set by admin.
- **Clearing & handling** = a fixed fee per order plus an optional % \[set by admin\].
- **Local delivery** = by town/zone; pickup is free.
- Prices on the site are in KES; the owner sets the exchange rate used to convert Dubai costs, and can lock it per order.

### Quote requests and refunds

| Situation | Who acts | What the customer sees |
| --- | --- | --- |
| Quote request (no weight, bulky, out of stock) | Admin prices it | Quoted total + Pay now / Decline link (48 h); nothing charged until they pay |
| Order already paid | Nobody: the checkout price is final | Nothing changes |
| Item becomes unavailable after payment | Admin offers an alternative or cancels the item | Refund under the Returns & Refunds terms |
| Exchange rate moves after order | Nobody: the rate is locked at order time | Nothing |

Rules: the admin cannot change the price of a paid order; refunds follow the Returns & Refunds policy terms and go back through Paystack to the M-Pesa number or card used; every quote, cancellation and refund is recorded in the order history and the audit log with who, when, amount and reason.

### Delivery estimate

Estimated arrival = today + Dubai dispatch time + transit time for the method + Kenya clearing time + local delivery time, skipping Sundays and public holidays. The estimate is shown as a date range on the product page, in checkout, in the confirmation, and on the tracking page. When admin updates a shipment step, the remaining dates are recalculated.

## Admin flows

The admin is a separate, staff-only area; every action that changes money, prices or access is checked against the staff member’s role and written to the audit log.

### Staff sign-in

1. Work email + password, or **Sign in with Google Workspace** limited to the company domain. *(Launch: email + password only; Workspace SSO added later. See decisions D-20.)*
2. Second step: 6-digit code from an authenticator app (SMS as backup only). Backup codes are issued once at setup.
3. Optional “trust this device for 30 days”; trusted devices are listed under Active sessions and can be revoked.
4. 5 failed attempts → account locked for 15 minutes and the owner is emailed.
5. Idle for 30 minutes → signed out.

### Orders

1. **Orders list** with tabs: All, Awaiting payment, Awaiting customer approval, To pack, In transit, Delivered, Cancelled. Search by order number, customer, phone or M-Pesa code.
2. **Order detail**: items, charges breakdown, payment record, shipment timeline, customer chat, internal notes, invoice and label printing.
3. **Update shipment**: set each step (Packed in Dubai, Shipped with carrier + tracking/AWB number, Arrived in Kenya, Cleared, Out for delivery, Delivered); the customer is notified at each step and estimates recalculate.
4. **Send quote (quote requests only)**: price each line of the request (items, shipping, duty, handling) and the delivery estimate → preview the customer message → send. Paid orders cannot be re-priced. The request moves to *Awaiting customer approval* until the customer responds or 48 hours pass.
5. **Refund**: full or partial, following the Returns & Refunds terms; requires a fresh 2FA code; issued through Paystack back to the M-Pesa number or card used.

### Products

1. **Products list**: tabs for 4x4 parts, Laptops, Phones, Low stock, Hidden; bulk price change, stock update, hide; CSV import/export.
2. **Add / edit product**: name, type, category, brand, description (rich text), photos, vehicle fitment (parts) or specifications (devices), price, compare-at price, cost, margin, VAT flag, SKU, OEM number, stock, low-stock alert, **weight and box size**, default shipping method, *quote required* switch, SEO title/URL/description, countries it is sold in.
3. Only Owner and Manager can change prices or costs.

### Messages

One inbox for WhatsApp, website chat and email. Each conversation shows the customer’s orders and vehicles. Quick actions: send product link, send a website payment link, ask for chassis number, create an order for the customer. Conversations can be assigned to a staff member.

### Payments

All transactions with method, reference (M-Pesa receipt code), order, amount and status (Confirmed, Pending, Failed, Refunded). All payments run through Paystack (M-Pesa and card only) and are confirmed automatically by Paystack’s webhook; unmatched payments appear in *Pending / unmatched* for manual matching. Payment methods can be switched on or off.

### Shipping settings

Methods, rates per kg / per m³, volumetric divisor, weight limits, duty % per category, clearing & handling fees, local delivery zones and fees, Dubai dispatch time and transit times per method, holidays, and the exchange rate.

### Content: blog, FAQs, pages

1. **Blog posts**: list with status (Draft, Scheduled, Published), author, category, views.
2. **Editor**: rich text (headings, bold/italic, lists, links, quotes, images, tables, embedded product cards, YouTube), autosave, preview, SEO panel (title, URL, meta description, Google preview), featured image, categories/tags, schedule or publish.
3. **FAQs**: grouped by topic (Ordering, Shipping from Dubai, Payments, Returns, Laptops & phones), drag to reorder, publish/hide.
4. **Pages**: Terms & Conditions, Privacy Policy, Cookie Policy, Returns & Refunds, Shipping Policy - edited in the same editor, each with a version number and “last updated” date shown to customers.

### Reviews moderation

New reviews wait in *Pending*. Staff can approve, reject (with reason), or reply publicly. Only verified purchases can be submitted. Reported reviews come back to *Pending*.

### Analytics

Visitors, sessions, top pages, traffic sources (Google search, social, WhatsApp, direct), search terms used on the site, conversion funnel (visit → product → cart → checkout → paid), sales by category and town, and cookie consent rates. Visitor-level analytics only counts people who accepted analytics cookies.

### Security & team

Invite staff by email, assign a role, require 2FA, view active sessions and sign them out, view and export the audit log, and set security options (2FA for all, auto sign-out, new-device alerts, admin restricted to Kenyan IP addresses, fresh 2FA for sensitive actions).

## Content, SEO & AI visibility

Traffic comes from pages that answer what 4x4 owners and device buyers search for; every page type below has a job and a set of technical must-haves.

| Page type | Job | Must have |
| --- | --- | --- |
| Vehicle pages (e.g. Land Cruiser Prado 150 parts) | Rank for “\[model\] parts Kenya” | Unique intro, parts grouped by category, FAQs for that model |
| Product pages | Rank for part names and OEM numbers | OEM number in title and page, fitment list, price + stock in Product structured data |
| Laptops & phones pages | Rank for “\[model\] price in Kenya” | Specs table, condition grade, warranty, price structured data |
| Blog articles | Answer questions (“Prado 150 service parts list”, “ex-UK vs new laptop”) | Clear H1, short answer in the first paragraph, linked products, Article structured data |
| FAQs | Answer pre-purchase questions (shipping time from Dubai, duty, payment, returns) | FAQPage structured data, one question per item |
| Legal pages | Trust and compliance | Version and last-updated date |

### Technical checklist

- Clean URLs (`/brakes/prado-150-front-brake-pads`), one H1 per page, unique title and meta description (editable in admin).
- Structured data: Organization, LocalBusiness, Product + Offer, BreadcrumbList, Article, FAQPage, Review/AggregateRating (approved reviews only).
- XML sitemap updated automatically; robots.txt blocks /admin and /account.
- Country-ready: `/ke/` path or subdomain per country, `hreflang` tags when a second country goes live.
- Fast on mobile: compressed images, lazy loading, good Core Web Vitals scores.
- Google Business Profile with the same name, phone and address as the website.

### AI assistants (ChatGPT, Gemini, Perplexity)

- Answer-first writing: each article and FAQ opens with a direct one-to-two-sentence answer.
- Consistent business facts (name, location, what is sold, shipping times) across the site, Google Business Profile and social pages.
- Real reviews and mentions in Kenyan 4x4 and tech communities.

## Privacy, cookies & analytics

No analytics or marketing tracking runs until the visitor actively says yes; only strictly necessary cookies load by default. This follows Kenya’s Data Protection Act, 2019, under which personal data collected through cookies needs express consent or another lawful basis, and guidance that scrolling or continued use does not count as consent ([CookieHub summary](https://www.cookiehub.com/dpa), [FlexyConsent guide](https://flexyconsent.com/blog/kenya-data-protection-act-cookie-consent-compliance-guide/)). The legal pages and this setup must be reviewed by a Kenyan data-protection lawyer before launch.

### Cookie categories

| Category | Examples | Default | Can be switched off |
| --- | --- | --- | --- |
| Strictly necessary | Sign-in session, cart, security (CSRF), cookie choice itself | On | No |
| Preferences | Saved vehicle, country and currency, language | Off | Yes |
| Analytics | Visits, pages viewed, traffic source, site search terms | Off | Yes |
| Marketing | Facebook/Google ads measurement, remarketing | Off | Yes |

### Consent banner behaviour

1. First visit: banner at the bottom with **Accept all**, **Necessary only (equal weight) and Customise; there is no separate Reject button**.
2. Customise opens a panel with one switch per category and a link to the Cookie Policy.
3. The choice is stored for 12 months, with the date and policy version; changing the policy version asks again.
4. A **Cookie settings** link in the footer reopens the panel at any time.
5. Analytics and marketing scripts load only after the matching category is accepted, and stop when it is withdrawn.

### What the store records

- **Always (needed to run the shop):** account details, orders, payments, delivery addresses, messages, and security logs.
- **Only with analytics consent:** pages viewed, device type, traffic source, site search terms, funnel steps.
- **Admin analytics** shows totals and trends, never a named visitor’s browsing history.

### Data protection duties (for the owner and lawyer to confirm)

- Register with the Office of the Data Protection Commissioner (ODPC) if the business is not exempt.
- Publish a Privacy Policy and Cookie Policy (ODPC guidance covers cookie policy requirements: [ODPC guidance notes, 2026](https://www.odpc.go.ke/wp-content/uploads/2026/07/ODPC-%E2%80%93-Guidance-Note-for-Data-Protection-Policies.pdf)).
- Customer rights from *My account → Privacy*: download my data, correct my data, delete my account; the summary above lists response times of 7 days for access and 14 days for correction or deletion.
- Data handled in Dubai (orders, addresses passed to the Dubai team or carriers) counts as a cross-border transfer and needs the safeguards the Act requires.
- Card details are never stored by the store; the payment provider handles them.

## Security requirements

The developer ticks each item before launch, and the tester verifies it in the test plan below.

### Customer accounts

- [ ] HTTPS everywhere; HSTS enabled.
- [ ] Google sign-in via OAuth 2.0 / OpenID Connect; only name, email and Google ID stored.
- [ ] SMS codes: 6 digits, expire in 10 minutes, single use, 5 wrong tries → 15-minute lock, rate-limited per phone and per IP.
- [ ] Passwords (email fallback) hashed with bcrypt or Argon2; minimum 8 characters; breached-password check.
- [ ] Session cookies are HttpOnly, Secure, SameSite=Lax; sign out everywhere from My account.
- [ ] A customer can only see their own orders, addresses and messages (checked on the server for every request).

### Admin

- [ ] Admin on a separate path or subdomain, blocked from search engines.
- [ ] 2FA required for every staff account; SSO limited to the company domain.
- [ ] Role permissions enforced on the server, not only hidden in the interface.
- [ ] Fresh 2FA code for refunds, price/cost changes, payout or payment-method changes, and team/security changes.
- [ ] Auto sign-out after 30 minutes idle; active sessions list with remote sign-out.
- [ ] Audit log of every sign-in and every change to orders, prices, refunds, content and settings; staff cannot edit or delete it.
- [ ] New-device and failed-login alerts to the owner.

### Payments and data

- [ ] Card and M-Pesa payments handled only by Paystack (hosted checkout or popup); the store never stores card numbers.
- [ ] Paystack webhooks verified (signature, amount, order reference) before an order is marked paid; duplicate events ignored.
- [ ] Order totals recalculated on the server at payment time; the browser’s total is never trusted.
- [ ] Daily encrypted backups, tested restore.
- [ ] Input validation and output escaping on all forms and rich-text content (no script injection through blog posts or reviews).
- [ ] Uploaded files checked for type and size; images re-encoded.
- [ ] Rate limits and CAPTCHA on sign-in, request-a-part and review forms.

## Test plan

Each case below has a steps column and an expected result; the tester sets Result to Pass or Fail and adds a comment on any failure. All cases must pass before launch, plus every item in *Security requirements*.

| ID | Area | Steps | Expected result | Result |
| --- | --- | --- | --- | --- |
| C-01 | Search | Choose Toyota › Prado 150 › 2016 in “Find parts” | Only parts marked as fitting Prado 150 are listed; vehicle stays selected on other pages | Not run |
| C-02 | Search | Search “04465-60320” | The matching brake pads appear first | Not run |
| C-03 | Laptops & phones | Filter Laptops + Ex-UK + 16GB | Only ex-UK laptops with 16GB RAM shown; counts update | Not run |
| C-04 | Sign in | Continue with Google with a new Google account | Account created with name + email; returned to the page they were on | Not run |
| C-05 | Sign in | Phone sign-in, enter a wrong code 5 times | Code entry locked for 15 minutes; message explains why | Not run |
| C-06 | Sign in | Use an SMS code after 11 minutes | Code rejected as expired; can request a new one | Not run |
| C-07 | Checkout | Cart with a Nairobi-stock item, pickup | Total = item price only; delivery shows FREE; pay now available | Not run |
| C-08 | Checkout | Cart with a 2.1 kg part, Air economy to Nakuru | Summary shows items, air shipping by chargeable weight, estimated duty & VAT, handling, local delivery; arrival date range shown | Not run |
| C-09 | Checkout | Switch Air economy → Sea freight | Shipping price and arrival range update immediately | Not run |
| C-10 | Checkout | Cart with a quote-required item | No payment taken; order submitted as Awaiting quote; customer sees what happens next | Not run |
| C-11 | Payment | Pay with M-Pesa, enter PIN on phone | Order marked Paid only after Paystack confirms the M-Pesa payment; reference saved | Not run |
| C-12 | Payment | Cancel the M-Pesa prompt | Order stays Awaiting payment; customer can retry | Not run |
| C-13 | Payment | Change the total in the browser before paying | Server recalculates; customer is charged the correct total | Not run |
| C-14 | Price change | Admin prices a quote request and sends it | Customer gets the quoted total, what it includes and a Pay now / Decline link; nothing charged until they pay | Not run |
| C-15 | Price change | Customer declines | Request closes; nothing was charged; logged | Not run |
| C-16 | Price change | Admin tries to change the price of a paid order | Not possible: paid prices are final; any refund follows the Returns & Refunds terms | Not run |
| C-17 | Tracking | Admin marks Shipped with AWB number | Customer notified; tracking page shows carrier, number and updated estimate | Not run |
| C-18 | Tracking | Open tracking link signed out | Shows status and dates, first name and town only | Not run |
| C-19 | Reviews | Customer without a delivered order tries to review | Not allowed; explains only verified buyers can review | Not run |
| C-20 | Reviews | Verified buyer submits a review | Shows as Pending in admin; not public until approved | Not run |
| C-21 | Cookies | First visit, click Necessary only | No analytics or marketing requests are made (check browser network tab) | Not run |
| C-22 | Cookies | Accept analytics, then withdraw in Cookie settings | Analytics stops after withdrawal; choice saved with date | Not run |
| A-01 | Admin sign-in | Correct password, no 2FA code | Cannot enter admin | Not run |
| A-02 | Admin sign-in | Google Workspace with a gmail.com account | Rejected: only company domain allowed | Not run |
| A-03 | Admin roles | Sales user opens a product price | Price fields read-only; server rejects a forced price change | Not run |
| A-04 | Refunds | Manager issues a partial refund | Asks for a fresh 2FA code; refund appears in Payments and the audit log | Not run |
| A-05 | Session | Leave admin idle 31 minutes | Signed out; must sign in with 2FA again | Not run |
| A-06 | Products | Add product without weight | Product saved as Quote required automatically, with a warning | Not run |
| A-07 | Shipping settings | Change the air rate per kg | New carts use the new rate; existing orders keep their locked price | Not run |
| A-08 | Blog | Write a post with headings, image, product card; schedule it | Appears at the scheduled time with correct SEO title, URL and Article data | Not run |
| A-09 | Blog security | Paste a script tag into a post | Script is removed or shown as text; never runs | Not run |
| A-10 | FAQs | Reorder and hide an FAQ | Public FAQ page reflects the new order; hidden item gone; FAQ structured data updated | Not run |
| A-11 | Legal pages | Publish a new Privacy Policy version | Version number and last-updated date shown; cookie banner asks again | Not run |
| A-12 | Audit log | Staff tries to delete an audit entry | Not possible for any role | Not run |

### Before launch

- [ ] All test cases above pass on mobile (Android Chrome, iPhone Safari) and desktop (Chrome, Edge).
- [ ] Real M-Pesa and card payments and a refund tested through Paystack live mode with a small amount; no WhatsApp ordering anywhere on the site.
- [ ] Legal pages reviewed by a Kenyan lawyer and published.
- [ ] ODPC registration confirmed (or exemption confirmed).
- [ ] Google Search Console and sitemap set up; Google Business Profile live.
- [ ] Backups and restore tested.
