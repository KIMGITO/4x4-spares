import type { CountryCode } from "./countries";

/**
 * Every public URL in one place, built for a country (`/ke/...`).
 * Pages and components call this instead of writing paths by hand.
 */
export function paths(country: CountryCode) {
  const base = `/${country}`;
  return {
    home: base,
    search: `${base}/search`,
    shop: `${base}/shop`,
    category: (slug: string) => `${base}/${slug}`,
    product: (categorySlug: string, productSlug: string) => `${base}/${categorySlug}/${productSlug}`,
    vehicles: `${base}/vehicles`,
    vehicle: (slug: string) => `${base}/vehicles/${slug}`,
    laptopsPhones: `${base}/laptops-phones`,
    deals: `${base}/deals`,
    requestPart: `${base}/request-a-part`,
    track: `${base}/track`,
    cart: `${base}/cart`,
    signIn: `${base}/sign-in`,
    account: `${base}/account`,
    wishlist: `${base}/account/wishlist`,
    garage: `${base}/account/garage`,
    addresses: `${base}/account/addresses`,
    security: `${base}/account/security`,
    privacy: `${base}/account/privacy`,
    blog: `${base}/blog`,
    faqs: `${base}/faqs`,
    contact: `${base}/contact`,
    about: `${base}/about`,
    legal: (slug: LegalSlug) => `${base}/legal/${slug}`,
  } as const;
}

export type Paths = ReturnType<typeof paths>;

export const LEGAL_SLUGS = ["terms", "privacy", "cookies", "returns", "shipping"] as const;
export type LegalSlug = (typeof LEGAL_SLUGS)[number];

/** Admin lives outside the country path; it is noindex and blocked in robots.txt. */
export const ADMIN_PATHS = {
  home: "/admin",
  signIn: "/admin/sign-in",
  orders: "/admin/orders",
  products: "/admin/products",
  messages: "/admin/messages",
  customers: "/admin/customers",
  payments: "/admin/payments",
  shipping: "/admin/settings/shipping",
  content: "/admin/content",
  reviews: "/admin/reviews",
  analytics: "/admin/analytics",
  security: "/admin/security",
  settings: "/admin/settings",
} as const;
