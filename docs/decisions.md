# Decisions

Choices not spelled out in `docs/flows.md`, and places where the designs or CLAUDE.md differed from it. Newest first.

## 20 Dec 2026: setup and design fixes

| # | Decision | Reason |
| --- | --- | --- |
| D-01 | Project is its own git repo at `4x4-spares/`. Layout follows the kickoff checklist: `CLAUDE.md`, `docs/`, `design/screens`, `design/logo`, `design/source-kit`. | It was nested inside an unrelated repo. |
| D-02 | Red "Can't find your part?" band: copy is now "Send your chassis number and we'll price it. Questions? WhatsApp us." **Request a part** is the main button; WhatsApp is the second one. | The old copy ("send on WhatsApp and get a quote") made WhatsApp a quote route. flows.md says WhatsApp is for questions only. |
| D-03 | Request a part page: WhatsApp card changed from "Faster on WhatsApp, send part name and logbook photo" to "Have a question first?" and points pricing to the form. | Same rule as D-02. |
| D-04 | Footer: removed "Become a partner". | No partner feature exists in flows.md. |
| D-05 | Footer: added a "Cookie settings" link. | flows.md, consent banner step 4: a footer link reopens the panel on every page. |
| D-06 | Checkout copy: "Price held for 30 minutes. The exchange rate stays locked for this order while you pay." The hold length is an admin setting (default 30). The rate is stored on the order when payment starts and never changes after. | flows.md: "the rate is locked at order time". Owner confirmed the rate must stay fixed through payment. |
| D-07 | Checkout "Heavy or bulky item?" card uses the truck icon, not the WhatsApp icon. | The quote route is in-site checkout, not WhatsApp. |
| D-07b | Request a part, "What happens next" step 3: "Pay on our website with M-Pesa or card, and we deliver to your town." | flows.md: the customer pays through the normal checkout; card is also accepted. |
| D-08 | Stack: React + Next.js on Cloudflare Workers, Supabase Postgres (database only), Prisma, Better Auth, Zustand, Resend, Africa's Talking, R2, Turnstile. Full detail in CLAUDE.md section 6. | Owner's choices. Better Auth replaces Auth.js because phone OTP, TOTP 2FA, roles and DB sessions come built in. |
| D-09 | Passwords are hashed with Argon2id, not Better Auth's default scrypt. | flows.md allows only bcrypt or Argon2. |
| D-10 | Code rules: components first, DRY, Zustand for client state only, no Claude attribution on commits. | Owner rules. |
| D-11 | Payment marks are SVG files in `design/logo/payments/` (mpesa, visa, mastercard): vector versions from Wikimedia Commons, checked for scripts and external links, with editor metadata stripped. They always sit on a white tile and are drawn through one shared helper. Used in the footer, product price card, cart payment options and admin Payment methods. | Owner asked for SVGs. On black they're unreadable, so they always sit on white. Before launch, check them against the official brand files (Mastercard Brand Center, Visa brand site, Safaricom) and the 'Secured by Paystack' badge rules. |
| D-12 | Admin Payments: removed the "Airtel Money, not offered (off)" toggle. | Rule: Paystack M-Pesa and card only. An off switch invites someone to turn it on. |
| D-13 | Product page: "Lipa na M-Pesa accepted" changed to "M-Pesa or card, through Paystack". | Lipa na M-Pesa is Safaricom's own till and paybill service. Payments here go through Paystack. |
| D-14 | Admin FAQs: removed the hidden FAQ "Do you accept Airtel Money?". | Owner: Paystack only, no Airtel anywhere. |

## Open questions for the owner

| # | Question | Where |
| --- | --- | --- |
| Q-01 | The roles table says customers sign in "with Google or phone code", but the sign-in flow and CLAUDE.md also list email + password. Assumed all three. | flows.md, Who uses the system |
| Q-02 | The roles table says visitors choose "Necessary only or Accept all", but the banner section also has Customise. Assumed all three. | flows.md, Who uses the system |
| Q-03 | Messages has a quick action "create an order for the customer". Assumed the order is created as *Awaiting payment* and the customer pays through a website payment link, so orders are still placed and paid on the site. | flows.md, Messages |
| Q-04 | The WhatsApp inbox in Messages needs the WhatsApp Business (Meta Cloud) API: another account and phone number. Confirm, or start with website chat and email only. | flows.md, Messages |
| Q-05 | Supabase has no African region. Proposed: Frankfurt (eu-central-1), recorded as a cross-border transfer for the ODPC review. | flows.md, Data protection duties |
| Q-06 | The order lifecycle diagram didn't come through in the Markdown export (only its caption). Please send it as an image if it adds rules beyond the text. | flows.md, Shipping & pricing rules |
| Q-07 | Cart shows "7-day returns" under the pay button. That's a specific policy promise not in flows.md (refunds follow the Returns & Refunds policy). Confirm 7 days, or show "Easy returns" with a link to the policy. | Screen 4, cart |
