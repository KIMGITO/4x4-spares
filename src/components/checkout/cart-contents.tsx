"use client";

import Link from "next/link";
import { type ReactElement, type ReactNode, useEffect, useState } from "react";
import { refreshCart } from "@/app/[country]/(store)/checkout/actions";
import { EmptyState } from "@/components/account/account-heading";
import { ItemRow } from "@/components/orders/item-row";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { FormAlert } from "@/components/ui/notice";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { StatusTag } from "@/components/ui/tag";
import { MAX_LINE_QUANTITY } from "@/lib/cart";
import { formatMoney } from "@/lib/money";
import type { CartItemView, CartView } from "@/lib/orders/checkout-view";
import { cartCount, type CartLine, useCartStore } from "@/stores/cart-store";
import { useHydrated } from "@/stores/use-hydrated";
import { CheckoutColumns, Panel } from "./checkout-parts";

interface CartContentsProps {
  readonly country: string;
  readonly shopPath: string;
  readonly deliveryPath: string;
  /** "Need help?" card, rendered on the server. */
  readonly help: ReactNode;
}

/** Ids and quantities only: the server reads everything else itself. */
export function basketOf(lines: readonly CartLine[]): { productId: string; quantity: number }[] {
  return lines.map(({ productId, quantity }) => ({ productId, quantity }));
}

function plural(count: number, one: string): string {
  return `${count} ${count === 1 ? one : `${one}s`}`;
}

/** Cart (screen 4): items, quantities and subtotal. Prices and stock are checked with the server on every change. */
export function CartContents({ country, shopPath, deliveryPath, help }: CartContentsProps): ReactElement {
  const hydrated = useHydrated(useCartStore);
  const { lines, setQuantity, remove, sync } = useCartStore();
  const [view, setView] = useState<CartView | null>(null);
  const [oldPrices, setOldPrices] = useState<Readonly<Record<string, number>>>({});
  const basketKey = JSON.stringify(basketOf(lines));

  useEffect(() => {
    if (!hydrated || basketKey === "[]") return;
    let current = true;
    void refreshCart(country, JSON.parse(basketKey)).then((fresh) => {
      if (!current || !fresh) return;
      const before = useCartStore.getState().lines;
      const changed = fresh.items.flatMap((item): readonly [string, number][] => {
        const old = before.find(({ productId }) => productId === item.productId)?.unitPriceMinor;
        return old !== undefined && old !== item.unitPriceMinor ? [[item.productId, old]] : [];
      });
      if (changed.length > 0) setOldPrices((known) => ({ ...known, ...Object.fromEntries(changed) }));
      sync(fresh.items.map(({ productId, name, href, imageUrl, unitPriceMinor }) => ({ productId, name, href, imageUrl, unitPriceMinor })));
      setView(fresh);
    });
    return () => {
      current = false;
    };
  }, [hydrated, basketKey, country, sync]);

  if (!hydrated) return <Panel as="h1" title="Your cart" className="min-h-60"><p className="text-body-s text-gray-500">Loading your cart</p></Panel>;
  if (lines.length === 0) {
    return (
      <EmptyState title="Your cart is empty" action={<ButtonLink href={shopPath}>Shop parts</ButtonLink>}>
        Add parts, laptops or phones, then come back here to order.
      </EmptyState>
    );
  }

  const missing = new Set(view?.missing);
  const itemOf = (id: string): CartItemView | undefined => view?.items.find(({ productId }) => productId === id);
  const sold = lines.filter(({ productId }) => !missing.has(productId));
  const priced = sold.filter(({ productId }) => !itemOf(productId)?.quoteOnly);
  const subtotal = priced.reduce((total, line) => total + line.unitPriceMinor * line.quantity, 0);
  const needsQuote = sold.some(({ productId }) => itemOf(productId)?.needsQuote);

  return (
    <CheckoutColumns
      main={
        <Panel
          as="h1"
          title={`Your cart (${plural(cartCount(lines), "item")})`}
          action={
            <Link href={shopPath} className="flex items-center gap-1 text-body-s font-bold text-red-600 hover:text-red-700">
              <Icon name="chevronLeft" size={16} />
              Continue shopping
            </Link>
          }
        >
          <ul className="divide-y divide-gray-200 border-t border-gray-200">
            {lines.map((line) => (
              <CartRow
                key={line.productId}
                line={line}
                item={itemOf(line.productId)}
                missing={missing.has(line.productId)}
                oldPriceMinor={oldPrices[line.productId]}
                onQuantity={(quantity) => setQuantity(line.productId, quantity)}
                onRemove={() => remove(line.productId)}
              />
            ))}
          </ul>
        </Panel>
      }
      side={
        <>
          <Panel title="Order summary">
            <p className="flex items-baseline justify-between gap-4 text-body font-bold">
              Subtotal ({plural(cartCount(priced), "item")})
              <span className="text-price whitespace-nowrap">{formatMoney(subtotal)}</span>
            </p>
            <p className="mt-1 mb-4 text-body-s text-gray-500">
              {needsQuote
                ? "Something here is priced by quote. You send the order without paying, and we reply with the full price."
                : "Shipping, import duty and delivery are added in the next step, before you pay."}
            </p>
            {sold.length > 0 ? (
              <ButtonLink href={deliveryPath} size="lg" block>
                Continue to delivery
              </ButtonLink>
            ) : (
              <FormAlert tone="error">Nothing in your cart is still on sale.</FormAlert>
            )}
          </Panel>
          {help}
        </>
      }
    />
  );
}

interface CartRowProps {
  readonly line: CartLine;
  /** Undefined until the server has answered. */
  readonly item?: CartItemView;
  readonly missing: boolean;
  readonly oldPriceMinor?: number;
  readonly onQuantity: (quantity: number) => void;
  readonly onRemove: () => void;
}

function CartRow({ line, item, missing, oldPriceMinor, onQuantity, onRemove }: CartRowProps): ReactElement {
  const price = item?.quoteOnly ? "Price on quote" : formatMoney(line.unitPriceMinor * line.quantity);
  return (
    <li className="py-4">
      <ItemRow size="md" name={line.name} imageUrl={line.imageUrl} href={missing ? undefined : line.href} detail={<RowNotes line={line} item={item} missing={missing} oldPriceMinor={oldPriceMinor} />} />
      <div className="mt-3 flex items-center justify-between gap-3 sm:pl-23">
        {missing ? <span /> : <QuantityStepper value={line.quantity} onChange={onQuantity} max={MAX_LINE_QUANTITY} label={`Quantity of ${line.name}`} />}
        <span className="ml-auto text-body font-bold whitespace-nowrap">{missing ? null : price}</span>
        <button type="button" onClick={onRemove} aria-label={`Remove ${line.name}`} className="flex size-11 shrink-0 items-center justify-center text-gray-500 hover:text-red-600">
          <Icon name="trash" size={18} />
        </button>
      </div>
    </li>
  );
}

function RowNotes({ line, item, missing, oldPriceMinor }: Pick<CartRowProps, "line" | "item" | "missing" | "oldPriceMinor">): ReactElement | null {
  if (missing) return <p className="mt-1 text-red-600">No longer sold. Remove it to continue; it is not part of your total.</p>;
  if (!item) return null;
  return (
    <div className="mt-1 flex flex-col items-start gap-1">
      <span>{item.quoteOnly ? "Priced by quote" : `${formatMoney(item.unitPriceMinor)} each, ${item.fromDubai ? "ships from Dubai" : "in Nairobi stock"}`}</span>
      {oldPriceMinor !== undefined ? (
        <StatusTag tone="amber">
          Price changed from {formatMoney(oldPriceMinor)}
        </StatusTag>
      ) : null}
      {!item.quoteOnly && line.quantity > item.stockQty ? (
        <span className="text-amber-700">
          {item.stockQty === 0 ? "Out of stock." : `Only ${item.stockQty} in stock.`} We will send a quote for this order.
        </span>
      ) : null}
    </div>
  );
}
