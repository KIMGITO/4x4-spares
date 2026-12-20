# Test results

One row per test ID from `docs/flows.md`. Update after every run: date, Pass or Fail, notes.

| ID | Area | Expected result | Date run | Result | Notes |
| --- | --- | --- | --- | --- | --- |
| C-01 | Search | Only parts marked as fitting Prado 150 are listed; vehicle stays selected on other pages | | Not run | |
| C-02 | Search | The matching brake pads appear first | | Not run | |
| C-03 | Laptops & phones | Only ex-UK laptops with 16GB RAM shown; counts update | | Not run | |
| C-04 | Sign in | Account created with name + email; returned to the page they were on | | Not run | |
| C-05 | Sign in | Code entry locked for 15 minutes; message explains why | | Not run | |
| C-06 | Sign in | Code rejected as expired; can request a new one | | Not run | |
| C-07 | Checkout | Total = item price only; delivery shows FREE; pay now available | | Not run | |
| C-08 | Checkout | Summary shows items, air shipping by chargeable weight, estimated duty & VAT, handling, local delivery; arrival date range shown | | Not run | |
| C-09 | Checkout | Shipping price and arrival range update immediately | | Not run | |
| C-10 | Checkout | No payment taken; order submitted as Awaiting quote; customer sees what happens next | | Not run | |
| C-11 | Payment | Order marked Paid only after Paystack confirms the M-Pesa payment; reference saved | | Not run | |
| C-12 | Payment | Order stays Awaiting payment; customer can retry | | Not run | |
| C-13 | Payment | Server recalculates; customer is charged the correct total | | Not run | |
| C-14 | Price change | Customer gets the quoted total, what it includes and a Pay now / Decline link; nothing charged until they pay | | Not run | |
| C-15 | Price change | Request closes; nothing was charged; logged | | Not run | |
| C-16 | Price change | Not possible: paid prices are final; any refund follows the Returns & Refunds terms | | Not run | |
| C-17 | Tracking | Customer notified; tracking page shows carrier, number and updated estimate | | Not run | |
| C-18 | Tracking | Shows status and dates, first name and town only | | Not run | |
| C-19 | Reviews | Not allowed; explains only verified buyers can review | | Not run | |
| C-20 | Reviews | Shows as Pending in admin; not public until approved | | Not run | |
| C-21 | Cookies | No analytics or marketing requests are made (check browser network tab) | | Not run | |
| C-22 | Cookies | Analytics stops after withdrawal; choice saved with date | | Not run | |
| A-01 | Admin sign-in | Cannot enter admin | | Not run | |
| A-02 | Admin sign-in | Rejected: only company domain allowed | | N/A | No Workspace SSO at launch (D-20). Check instead: admin sign-in shows no Google option. |
| A-03 | Admin roles | Price fields read-only; server rejects a forced price change | | Not run | |
| A-04 | Refunds | Asks for a fresh 2FA code; refund appears in Payments and the audit log | | Not run | |
| A-05 | Session | Signed out; must sign in with 2FA again | | Not run | |
| A-06 | Products | Product saved as Quote required automatically, with a warning | | Not run | |
| A-07 | Shipping settings | New carts use the new rate; existing orders keep their locked price | | Not run | |
| A-08 | Blog | Appears at the scheduled time with correct SEO title, URL and Article data | | Not run | |
| A-09 | Blog security | Script is removed or shown as text; never runs | | Not run | |
| A-10 | FAQs | Public FAQ page reflects the new order; hidden item gone; FAQ structured data updated | | Not run | |
| A-11 | Legal pages | Version number and last-updated date shown; cookie banner asks again | | Not run | |
| A-12 | Audit log | Not possible for any role | | Not run | |
