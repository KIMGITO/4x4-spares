# Screens

All 38 approved screens. Status: Not started, In progress, Built, Tested. Routes use the `/ke/` country path.

| # | Screen | Design file | Route | Phase | Test IDs | Status |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | Style guide | `design/screens/0-style-guide.png` | `/styleguide` (component gallery, noindex) | 1 | - | Built |
| 1 | Home (desktop) | `design/screens/1-home-desktop.png` | `/ke` | 2 | C-01, C-02 | Built |
| 2 | Shop (parts) | `design/screens/2-shop-desktop.png` | `/ke/shop, /ke/[category], /ke/vehicles/[model]` | 2 | C-01, C-02 | Built |
| 3 | Product | `design/screens/3-product-desktop.png` | `/ke/[category]/[slug]` | 2 | C-08 (estimate) | Built (simplified, D-79) |
| 4 | Cart & checkout | `design/screens/4-cart-checkout-desktop.png` | `/ke/cart` | 4 | C-07, C-10, C-11, C-12, C-13 | Built (separate steps, D-95) |
| 5 | Request a part | `design/screens/5-request-part-desktop.png` | `/ke/request-a-part` | 4 | - | Built (D-102) |
| 6 | Home (mobile) | `design/screens/6-home-mobile.png` | `/ke` | 2 | C-01 | Built (no tab bar, D-79) |
| 7 | Laptops & phones | `design/screens/7-laptops-phones-desktop.png` | `/ke/laptops-phones` | 2 | C-03 | Built (no trust tiles, D-79) |
| 8 | Sign in (desktop) | `design/screens/8-sign-in-desktop.png` | `/ke/sign-in` | 3 | C-04 | Tested (D-74) |
| 9 | Sign in (mobile) | `design/screens/9-sign-in-mobile.png` | `/ke/sign-in` (+ `/ke/sign-in/phone`, `/forgot`, `/reset`) | 3 | C-04, C-05 | Tested |
| 10 | Verify code (mobile) | `design/screens/10-verify-code-mobile.png` | `/ke/sign-in/verify` | 3 | C-05, C-06 | Tested |
| 11 | My account | `design/screens/11-my-account-desktop.png` | `/ke/account`, `/account/garage`, `/wishlist`, `/addresses`, `/security`, `/privacy` | 3 | - | Tested (D-75, D-76) |
| 12 | Checkout: delivery & shipping | `design/screens/12-checkout-shipping-desktop.png` | `/ke/checkout/delivery` | 4 | C-08, C-09 | Built |
| 13 | Pay a quote (mobile) | `design/screens/13-pay-quote-mobile.png` | `/ke/quote/[token]` | 4 | C-14, C-15 | Built |
| 14 | Order tracking | `design/screens/14-order-tracking-desktop.png` | `/ke/track/[token], /ke/account/orders/[id]` | 4 | C-17, C-18 | Built (D-100) |
| 15 | Blog list | `design/screens/15-blog-desktop.png` | `/ke/blog` | 6 | A-08 | Not started |
| 16 | Blog article | `design/screens/16-blog-article-desktop.png` | `/ke/blog/[slug]` | 6 | A-08, A-09 | Not started |
| 17 | FAQs | `design/screens/17-faqs-desktop.png` | `/ke/faqs` | 6 | A-10 | Not started |
| 18 | Legal page (Cookie policy) | `design/screens/18-legal-cookie-policy-desktop.png` | `/ke/legal/[slug]` | 6 | A-11 | Not started |
| 19 | Cookie banner | `design/screens/19-cookie-banner-desktop.png` | `component, every public page` | 7 | C-21 | Not started |
| 20 | Cookie settings | `design/screens/20-cookie-settings-desktop.png` | `component panel, footer link` | 7 | C-22 | Not started |
| 21 | Product reviews | `design/screens/21-product-reviews-desktop.png` | `/ke/[category]/[slug]#reviews, /ke/account/orders/[id]/review` | 6 | C-19, C-20 | Not started |
| A0 | Admin sign-in (2FA) | `design/screens/A0-admin-sign-in.png` | `/admin/sign-in` | 5 | A-01, A-02, A-05 | Not started |
| A1 | Admin overview | `design/screens/A1-admin-overview.png` | `/admin` | 5 | - | Not started |
| A2 | Orders | `design/screens/A2-admin-orders.png` | `/admin/orders` | 5 | - | Not started |
| A3 | Order detail | `design/screens/A3-admin-order-detail.png` | `/admin/orders/[id]` | 5 | A-04, C-16, C-17 | Not started |
| A4 | Products | `design/screens/A4-admin-products.png` | `/admin/products` | 5 | A-03 | Not started |
| A5 | Add / edit product | `design/screens/A5-admin-add-product.png` | `/admin/products/new, /admin/products/[id]` | 5 | A-03, A-06 | Not started |
| A6 | Messages | `design/screens/A6-admin-messages.png` | `/admin/messages` | 5 | - | Not started |
| A7 | Payments | `design/screens/A7-admin-payments.png` | `/admin/payments` | 5 | A-04 | Not started |
| A8 | Security & team | `design/screens/A8-admin-security-team.png` | `/admin/security` | 5 | A-12 | Not started |
| A9 | Shipping settings | `design/screens/A9-admin-shipping-settings.png` | `/admin/settings/shipping` | 5 | A-07 | Not started |
| A10 | Send quote | `design/screens/A10-admin-send-quote.png` | `/admin/orders/[id]/quote` | 5 | C-14 | Not started |
| A11 | Blog posts | `design/screens/A11-admin-blog-posts.png` | `/admin/content/blog` | 6 | A-08 | Not started |
| A12 | Blog editor | `design/screens/A12-admin-blog-editor.png` | `/admin/content/blog/[id]` | 6 | A-08, A-09 | Not started |
| A13 | FAQs (admin) | `design/screens/A13-admin-faqs.png` | `/admin/content/faqs` | 6 | A-10 | Not started |
| A14 | Reviews moderation | `design/screens/A14-admin-reviews.png` | `/admin/reviews` | 6 | C-20 | Not started |
| A15 | Analytics | `design/screens/A15-admin-analytics.png` | `/admin/analytics` | 7 | C-22 (consent rates) | Not started |

Phase 1 also built the shared layout used by every screen: public header (top bar, search, account/wishlist/cart, category nav), mobile header, menu and tab bar, red "Can't find your part?" band, footer, and the admin shell (sidebar, top bar, page header). Screens 1 to 21 and A0 to A15 stay "Not started" until their own pages are built.

Not designed yet (see docs/decisions.md Q-08): admin Customers, admin general Settings, admin Legal pages list (editing uses the blog editor, A12).
