import { firstName } from "@/lib/account-summary";
import { formatWeight } from "@/lib/orders/price-rows";
import { type OrderStatus, orderNumber, shipmentSteps } from "@/lib/orders/status";
import type { TrackingView } from "@/lib/orders/tracking-view";
import { formatDateRange } from "../pricing/calendar";
import { buildTimeline, type Timeline, type TimelineContext, type TimelineOrder } from "./timeline";

export interface TrackedOrder extends TimelineOrder {
  readonly seq: number;
  readonly town: string;
  readonly contactName: string | null;
  readonly methodName: string | null;
  readonly chargeableGrams: number | null;
  readonly lines: readonly { readonly id: string; readonly name: string; readonly imageUrl: string | null; readonly quantity: number }[];
  readonly shipment: {
    readonly carrier: string | null;
    readonly trackingNumber: string | null;
    readonly weightGrams: number | null;
    readonly boxes: number | null;
    readonly delayReason: string | null;
  } | null;
}

const CLOSED_LINES: Partial<Record<OrderStatus, readonly [string, string]>> = {
  awaiting_quote: ["Waiting for a quote", "We are working out the full price. Nothing has been charged."],
  awaiting_approval: ["Quote sent", "The price has been sent. Nothing has been charged."],
  awaiting_payment: ["Waiting for payment", "We start as soon as the order is paid."],
  declined: ["Quote declined", "This request is closed. Nothing was charged."],
  expired: ["Quote expired", "This request is closed. Nothing was charged."],
  cancelled: ["Order cancelled", "This order is closed."],
};

const FULL = 100;

function statusLine(order: TrackedOrder): string {
  const bySea = order.methodCode === "sea_freight";
  const lines: Partial<Record<OrderStatus, string>> = {
    paid: order.shipsFromDubai ? "We are packing your order in Dubai." : "We are packing your order in Nairobi.",
    packed: "Your parcel is packed and waiting to leave Dubai.",
    shipped: bySea ? "Your parcel is on a ship from Dubai to Kenya." : "Your parcel is on a flight from Dubai to Nairobi.",
    arrived: "Your parcel is in Kenya and going through customs.",
    cleared: "Customs has cleared your parcel.",
    out_for_delivery: order.isPickup ? `Your order is ready to collect at ${order.town}.` : `Your parcel is on its way to ${order.town}.`,
    delivered: order.isPickup ? "Your order has been collected." : "Your order has been delivered.",
  };
  return lines[order.status] ?? "";
}

function headlineOf(order: TrackedOrder, arrival: Timeline["arrival"]): string {
  if (order.status === "delivered") return order.isPickup ? "Collected" : "Delivered";
  if (order.status === "out_for_delivery" && order.isPickup) return "Ready for pickup";
  if (!arrival) return "On its way";
  return `${order.isPickup ? "Ready" : "Arriving"} ${formatDateRange(arrival)}`;
}

/** Position on the Dubai to Nairobi bar: packed at the start, arrived at the end. */
function routePercent(order: TrackedOrder): number | undefined {
  if (!order.shipsFromDubai) return undefined;
  const position = shipmentSteps(true).indexOf(order.status);
  if (position < 0) return undefined;
  const [start, end] = [shipmentSteps(true).indexOf("packed"), shipmentSteps(true).indexOf("arrived")];
  return Math.min(FULL, Math.max(0, Math.round(((position - start) / (end - start)) * FULL)));
}

/** Copies only what the public link may show, field by field, so a new order column can never leak (C-18). */
export function toPublicTracking(order: TrackedOrder, context: TimelineContext): TrackingView {
  const { steps, arrival } = buildTimeline(order, context);
  const closed = CLOSED_LINES[order.status];
  const { shipment } = order;
  const bySea = order.methodCode === "sea_freight";
  const weight = shipment?.weightGrams ?? order.chargeableGrams;
  const boxes = shipment?.boxes ? `, ${shipment.boxes} ${shipment.boxes === 1 ? "box" : "boxes"}` : "";
  const details = [
    ["Method", order.methodName ?? (order.shipsFromDubai ? null : "From Nairobi stock")],
    ["Carrier", shipment?.carrier],
    [bySea ? "Booking number" : "Air waybill", shipment?.trackingNumber],
    ["Weight", weight ? `${formatWeight(weight)}${boxes}` : null],
    [order.isPickup ? "Collect from" : "Deliver to", order.town],
  ] as const;
  return {
    number: orderNumber(order.seq),
    firstName: order.contactName ? firstName(order.contactName) : null,
    town: order.town,
    headline: closed?.[0] ?? headlineOf(order, arrival),
    line: closed?.[1] ?? statusLine(order),
    delayReason: shipment?.delayReason ?? undefined,
    routePercent: routePercent(order),
    bySea,
    steps,
    details: details.flatMap(([label, value]) => (value ? [{ label, value }] : [])),
    items: order.lines.map(({ id, name, imageUrl, quantity }) => ({ id, name, imageUrl, quantity })),
  };
}
