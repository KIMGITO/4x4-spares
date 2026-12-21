import type { StatusTone } from "@/components/ui/tag";
import type { Paths } from "@/lib/paths";
import { quoteOpen } from "./quote";
import type { OrderStatus } from "./status";

/** Status tag on My orders. */
export const STATUS_TAGS: Readonly<Record<OrderStatus, { readonly label: string; readonly tone: StatusTone }>> = {
  awaiting_quote: { label: "Awaiting quote", tone: "amber" },
  awaiting_approval: { label: "Quote ready", tone: "amber" },
  awaiting_payment: { label: "Awaiting payment", tone: "amber" },
  paid: { label: "Paid", tone: "blue" },
  packed: { label: "Packed", tone: "blue" },
  shipped: { label: "In transit", tone: "blue" },
  arrived: { label: "In Kenya", tone: "blue" },
  cleared: { label: "In Kenya", tone: "blue" },
  out_for_delivery: { label: "Out for delivery", tone: "blue" },
  delivered: { label: "Delivered", tone: "green" },
  declined: { label: "Quote declined", tone: "gray" },
  expired: { label: "Quote expired", tone: "gray" },
  cancelled: { label: "Cancelled", tone: "gray" },
};

export const ORDER_FILTERS = ["all", "progress", "delivered"] as const;
export type OrderFilter = (typeof ORDER_FILTERS)[number];
export const FILTER_LABELS: Readonly<Record<OrderFilter, string>> = { all: "All", progress: "In progress", delivered: "Delivered" };

const FINISHED: ReadonlySet<OrderStatus> = new Set(["delivered", "declined", "expired", "cancelled"]);

export function toOrderFilter(value: unknown): OrderFilter {
  return ORDER_FILTERS.find((filter) => filter === value) ?? "all";
}

export function matchesFilter(status: OrderStatus, filter: OrderFilter): boolean {
  if (filter === "all") return true;
  return filter === "delivered" ? status === "delivered" : !FINISHED.has(status);
}

interface ActionableOrder {
  readonly id: string;
  readonly status: OrderStatus;
  readonly quote: { readonly token: string; readonly expiresAt: Date } | null;
}

/** What the customer has to do next, if anything: pay, or answer a quote. */
export function orderAction(order: ActionableOrder, p: Paths, now: Date): { readonly label: string; readonly href: string } | null {
  if (order.status === "awaiting_payment") return { label: "Pay now", href: p.checkoutPayment(order.id) };
  if (order.status === "awaiting_approval" && order.quote && quoteOpen(order.quote, now)) return { label: "See your quote", href: p.quote(order.quote.token) };
  return null;
}
