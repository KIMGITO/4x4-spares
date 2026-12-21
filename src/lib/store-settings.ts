/**
 * Store details shown in the header, footer and contact areas. They are admin
 * settings stored in the database (CLAUDE.md section 11), never hard-coded;
 * seed values are marked SAMPLE until the owner replaces them.
 */
export interface StoreSettings {
  readonly storeName: string;
  /** "Nairobi, Kenya" in the top bar and footer. */
  readonly location: string;
  /** Top bar middle text, e.g. "Genuine 4x4 parts, Laptops & phones, Imported from Dubai". */
  readonly topBarMessage: string;
  /** Brand line under the footer logo, e.g. "Quality parts. Trusted connections." Empty hides it. */
  readonly tagline: string;
  /** Footer blurb under the logo. */
  readonly footerBlurb: string;
  /** Phone number as shown, e.g. "+254 7XX XXX XXX". */
  readonly phoneDisplay: string;
  /** WhatsApp number in international format without "+", for wa.me links (questions only). */
  readonly whatsappNumber: string;
  readonly email: string;
  /** "We usually reply within 2 hours." Null hides the line until the owner sets it. */
  readonly replyHours: number | null;
}

/** wa.me link for questions. WhatsApp never takes orders. */
export function whatsappHref(settings: Pick<StoreSettings, "whatsappNumber">, text?: string): string {
  const query = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${settings.whatsappNumber}${query}`;
}
