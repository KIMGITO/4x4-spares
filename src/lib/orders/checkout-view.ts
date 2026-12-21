import type { PriceRow } from "./price-rows";

/** What the cart and the delivery step receive from the server: finished wording and amounts, nothing to calculate. */

export interface CartItemView {
  readonly productId: string;
  readonly name: string;
  readonly href: string;
  readonly imageUrl: string;
  readonly unitPriceMinor: number;
  readonly quantity: number;
  readonly stockQty: number;
  readonly fromDubai: boolean;
  /** Priced by the store after the order is sent. */
  readonly needsQuote: boolean;
  /** Always quoted, whatever the quantity: its listed price is not shown. */
  readonly quoteOnly: boolean;
}

export interface CartView {
  readonly items: readonly CartItemView[];
  /** Products no longer sold. */
  readonly missing: readonly string[];
}

export interface MethodView {
  readonly code: "air_express" | "air_economy" | "sea_freight";
  readonly name: string;
  readonly description: string;
  readonly icon: "plane" | "ship";
  readonly recommended: boolean;
  readonly available: boolean;
  readonly unavailableReason?: string;
  readonly cost: string;
  readonly arrives: string;
}

export interface LegView {
  readonly label: string;
  readonly icon: "box" | "plane" | "ship" | "shieldCheck" | "truck" | "pin";
  readonly days: string;
}

export interface PayView {
  readonly mode: "pay";
  readonly cart: CartView;
  readonly methods: readonly MethodView[];
  readonly methodCode?: MethodView["code"];
  readonly methodName?: string;
  readonly weight?: string;
  readonly rows: readonly PriceRow[];
  readonly totalMinor: number;
  readonly arrives: string;
  readonly legs: readonly LegView[];
}

export interface QuoteView {
  readonly mode: "quote";
  readonly cart: CartView;
}

export type DeliveryView = PayView | QuoteView;
export type DeliveryViewResult = { readonly ok: true; readonly view: DeliveryView } | { readonly ok: false; readonly error: string };
