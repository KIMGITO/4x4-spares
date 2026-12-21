import "server-only";
import type { CountryCode } from "@/lib/countries";
import { formatMoney } from "@/lib/money";
import type { CartView, DeliveryView, LegView, MethodView } from "@/lib/orders/checkout-view";
import { formatWeight, type OrderCharges, priceRows } from "@/lib/orders/price-rows";
import type { BasketInput } from "@/lib/schemas/checkout";
import { formatDateRange, todayIn } from "@/server/pricing/calendar";
import type { JourneyLeg } from "@/server/pricing/delivery";
import { getPricingRules } from "@/server/pricing/load";
import { needsQuote } from "@/server/pricing/price";
import type { DaySpan, MethodCode, PricingRules, ZoneRule } from "@/server/pricing/rules";
import { type Basket, loadBasket } from "./basket";
import { checkoutOptions, type PayableOptions } from "./checkout-options";

/** A town the store delivers to, or a pickup point. */
export type Destination = { readonly kind: "town"; readonly town: string } | { readonly kind: "pickup"; readonly zoneId: string };

export function zoneFor(rules: Pick<PricingRules, "zones">, destination: Destination): ZoneRule | undefined {
  return destination.kind === "pickup"
    ? rules.zones.find((zone) => zone.isPickup && zone.id === destination.zoneId)
    : rules.zones.find((zone) => !zone.isPickup && zone.towns.includes(destination.town));
}

/** Town shown on the order: the customer's town, or the pickup point. */
export function destinationName(zone: ZoneRule, destination: Destination): string {
  return destination.kind === "town" ? destination.town : (zone.pickupPoint ?? zone.name);
}

export function toCartView(basket: Basket, rules: PricingRules, quoteProductIds: readonly string[] = []): CartView {
  return {
    items: basket.lines.map((line) => ({
      productId: line.productId,
      name: line.name,
      href: line.href,
      imageUrl: line.imageUrl,
      unitPriceMinor: line.unitPriceMinor,
      quantity: line.quantity,
      stockQty: line.stockQty,
      fromDubai: line.stockLocation === "dubai",
      needsQuote: needsQuote(line, rules) || quoteProductIds.includes(line.productId),
      quoteOnly: line.quoteRequired,
    })),
    missing: basket.missing,
  };
}

export async function getCartView(country: CountryCode, input: BasketInput): Promise<CartView> {
  const [basket, rules] = await Promise.all([loadBasket(country, input), getPricingRules(country)]);
  return toCartView(basket, rules);
}

export function chargesOf(options: PayableOptions, zone: ZoneRule, destination: Destination): OrderCharges {
  const { price, method } = options;
  return {
    itemCount: price.itemCount,
    itemsMinor: price.itemsMinor,
    shippingMinor: price.shipping?.costMinor ?? 0,
    dutyVatMinor: price.dutyVatMinor,
    clearingMinor: price.clearingMinor,
    deliveryMinor: price.deliveryMinor,
    discountMinor: price.discountMinor,
    totalMinor: price.totalMinor,
    shipsFromDubai: price.shipping !== null,
    methodName: method?.name ?? null,
    chargeableGrams: price.shipping?.chargeableGrams ?? null,
    isPickup: zone.isPickup,
    town: destinationName(zone, destination),
  };
}

const LEG_ICONS: Readonly<Record<JourneyLeg["key"], LegView["icon"]>> = { dispatch: "box", transit: "plane", clearing: "shieldCheck", local: "truck" };

function legIcon(leg: JourneyLeg, bySea: boolean, isPickup: boolean): LegView["icon"] {
  if (leg.key === "transit" && bySea) return "ship";
  return leg.key === "local" && isPickup ? "pin" : LEG_ICONS[leg.key];
}

function daysText({ min, max }: DaySpan): string {
  if (max === 0) return "Same day";
  if (min === max) return `${max} working ${max === 1 ? "day" : "days"}`;
  return `${min} to ${max} working days`;
}

/** Methods, charges and dates for the delivery step (screen 12). Null when the store does not deliver there. */
export async function getDeliveryView(country: CountryCode, input: BasketInput, destination: Destination, methodCode?: MethodCode): Promise<DeliveryView | null> {
  const [basket, rules] = await Promise.all([loadBasket(country, input), getPricingRules(country)]);
  const zone = zoneFor(rules, destination);
  if (!zone || basket.lines.length === 0) return null;
  const options = checkoutOptions({ lines: basket.lines, zone, rules, today: todayIn(rules.timeZone, new Date()), methodCode });
  if (options.mode === "quote") return { mode: "quote", cart: toCartView(basket, rules, options.quoteProductIds) };
  const { price, method, legs } = options;
  const bySea = method?.rateBasis === "per_cbm";
  return {
    mode: "pay",
    cart: toCartView(basket, rules),
    methods: options.methods.flatMap((option): readonly MethodView[] =>
      option.code === "nairobi_stock"
        ? []
        : [
            {
              code: option.code,
              name: option.name,
              description: option.description,
              icon: option.code === "sea_freight" ? "ship" : "plane",
              recommended: option.recommended,
              available: option.available,
              unavailableReason: option.unavailableReason,
              cost: formatMoney(option.costMinor),
              arrives: formatDateRange(option.arrival),
            },
          ],
    ),
    methodCode: method && method.code !== "nairobi_stock" ? method.code : undefined,
    methodName: method?.name,
    weight: price.shipping ? formatWeight(price.shipping.chargeableGrams) : undefined,
    rows: priceRows(chargesOf(options, zone, destination)),
    totalMinor: price.totalMinor,
    arrives: formatDateRange(options.arrival, { withYear: true }),
    legs: legs.map((leg) => ({ label: leg.label, icon: legIcon(leg, bySea, zone.isPickup), days: daysText(leg.days) })),
  };
}
