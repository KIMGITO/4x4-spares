import { formatMoney } from "@/lib/money";

/** What an order costs, charge by charge; the same shape at checkout, on the order, on a quote and in messages. */
export interface OrderCharges {
  readonly itemCount: number;
  readonly itemsMinor: number;
  readonly shippingMinor: number;
  readonly dutyVatMinor: number;
  readonly clearingMinor: number;
  readonly deliveryMinor: number;
  readonly discountMinor: number;
  readonly totalMinor: number;
  readonly shipsFromDubai: boolean;
  readonly methodName: string | null;
  readonly chargeableGrams: number | null;
  readonly isPickup: boolean;
  readonly town: string;
}

export interface PriceRow {
  readonly label: string;
  /** Small line under the label. */
  readonly note?: string;
  readonly amount: string;
}

const GRAMS_PER_KG = 1000;
const WEIGHT = new Intl.NumberFormat("en-KE", { maximumFractionDigits: 2 });

/** 2100 -> "2.1 kg". */
export function formatWeight(grams: number): string {
  return `${WEIGHT.format(grams / GRAMS_PER_KG)} kg`;
}

/** Every charge on its own row (flows.md, Checkout step 3). Nairobi-only orders have no shipping, duty or clearing rows. */
export function priceRows(charges: OrderCharges): readonly PriceRow[] {
  const dubaiRows: readonly PriceRow[] = charges.shipsFromDubai
    ? [
        {
          label: `${charges.methodName ?? "International"} shipping`,
          note: charges.chargeableGrams === null ? undefined : `${formatWeight(charges.chargeableGrams)} chargeable weight`,
          amount: formatMoney(charges.shippingMinor),
        },
        { label: "Import duty & VAT", note: "Included, no extra charges on arrival", amount: formatMoney(charges.dutyVatMinor) },
        { label: "Clearing & handling", amount: formatMoney(charges.clearingMinor) },
      ]
    : [];
  return [
    { label: `Items (${charges.itemCount})`, amount: formatMoney(charges.itemsMinor) },
    ...dubaiRows,
    { label: charges.isPickup ? "Pickup" : `Delivery to ${charges.town}`, amount: charges.deliveryMinor === 0 ? "FREE" : formatMoney(charges.deliveryMinor) },
    ...(charges.discountMinor > 0 ? [{ label: "Discount", amount: `-${formatMoney(charges.discountMinor)}` }] : []),
  ];
}
