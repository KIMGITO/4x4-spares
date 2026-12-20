# SEO report

One row per public route, filled in when the route is built (CLAUDE.md section 8). Lighthouse is mobile; targets: Performance ≥ 90, SEO = 100, Accessibility ≥ 95.

| Route | Title / description | H1 | Structured data | Canonical, OG, sitemap | Lighthouse P / SEO / A11y | Date | Issues |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/ke` | Placeholder, `noindex` until Phase 2 | One H1 (checked by e2e) | Organization, LocalBusiness (Phase 2) | | | 2026-12-20 | Phase 1 placeholder only |
| `/ke/shop`, `/ke/[category]` | | | BreadcrumbList | | | | Not built |
| `/ke/vehicles/[model]` | | | BreadcrumbList, FAQPage | | | | Not built |
| `/ke/[category]/[slug]` | | | Product + Offer, BreadcrumbList, AggregateRating | | | | Not built |
| `/ke/laptops-phones` | | | BreadcrumbList | | | | Not built |
| `/ke/request-a-part` | | | BreadcrumbList | | | | Not built |
| `/ke/blog` | | | BreadcrumbList | | | | Not built |
| `/ke/blog/[slug]` | | | Article, BreadcrumbList | | | | Not built |
| `/ke/faqs` | | | FAQPage | | | | Not built |
| `/ke/legal/[slug]` | | | BreadcrumbList | | | | Not built |

Deliberately excluded from the sitemap and set to noindex: `/ke/cart`, `/ke/checkout/*`, `/ke/account/*`, `/ke/sign-in*`, `/ke/quote/*`, `/ke/track/*`, `/admin/*`.

## Site-wide (Phase 1)

- `robots.txt`: allows `/`, disallows `/admin`, `/api`, `/styleguide` and per country `/ke/account`, `/ke/cart`, `/ke/checkout`, `/ke/sign-in`, `/ke/quote`, `/ke/track`; points to `/sitemap.xml` (sitemap built in Phase 2 with the first indexable pages).
- Admin: `noindex, nofollow` meta tag and `X-Robots-Tag` header.
- Country path `/ke/` in place; `/` redirects to `/ke` (307, so it can change when more countries go live). hreflang is added when a second country goes live.
- Fonts self-hosted through next/font (no requests to Google from visitors); logos served as trimmed WebP (59 KB and 39 KB, from 503 KB and 295 KB PNG).
