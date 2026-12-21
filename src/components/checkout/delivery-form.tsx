"use client";

import Link from "next/link";
import { type ReactElement, type ReactNode, useEffect, useState } from "react";
import type { DefaultValues } from "react-hook-form";
import { priceDelivery, submitOrder } from "@/app/[country]/(store)/checkout/actions";
import { EmptyState } from "@/components/account/account-heading";
import { useActionForm } from "@/components/forms/use-action-form";
import { ItemRow } from "@/components/orders/item-row";
import { PriceSummary } from "@/components/orders/price-summary";
import { ResultMessage } from "@/components/sign-in/sign-in-forms";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { FormAlert } from "@/components/ui/notice";
import { OptionCard } from "@/components/ui/option-card";
import { Badge } from "@/components/ui/tag";
import { formatMoney } from "@/lib/money";
import type { CartItemView, DeliveryView, DeliveryViewResult, LegView, MethodView, PayView } from "@/lib/orders/checkout-view";
import { type DeliveryInput, deliverySchema } from "@/lib/schemas/checkout";
import { useCartStore } from "@/stores/cart-store";
import { useCheckoutStore } from "@/stores/checkout-store";
import { useHydrated } from "@/stores/use-hydrated";
import { basketOf } from "./cart-contents";
import { CheckoutColumns, Panel } from "./checkout-parts";

export interface AddressOption {
  readonly id: string;
  readonly label: string;
  readonly town: string;
  /** "Jane, +254712345678, Section 58, near Naivas". */
  readonly summary: string;
}

export interface PickupOption {
  readonly zoneId: string;
  readonly name: string;
  readonly detail: string;
}

interface DeliveryFormProps {
  readonly country: string;
  readonly addresses: readonly AddressOption[];
  readonly pickups: readonly PickupOption[];
  readonly towns: readonly string[];
  readonly contact: { readonly name: string; readonly phone: string };
  readonly priceHoldMinutes: number;
  readonly cartPath: string;
  readonly shopPath: string;
  readonly help: ReactNode;
}

const FORM_ID = "delivery-form";

interface Fields {
  readonly kind: DeliveryInput["kind"];
  readonly addressId: string;
  readonly zoneId: string;
  readonly recipientName: string;
  readonly phone: string;
  readonly town: string;
  readonly details: string;
  readonly landmark: string;
}

type Destination = { readonly kind: "town"; readonly town: string } | { readonly kind: "pickup"; readonly zoneId: string };

function destinationOf(values: Partial<Fields>, addresses: readonly AddressOption[]): Destination | null {
  if (values.kind === "pickup") return values.zoneId ? { kind: "pickup", zoneId: values.zoneId } : null;
  const town = values.kind === "saved" ? addresses.find(({ id }) => id === values.addressId)?.town : values.town;
  return town ? { kind: "town", town } : null;
}

/** Delivery & shipping (screen 12). Every price and date comes from the server and is asked for again on each change (C-09). */
export function DeliveryForm(props: DeliveryFormProps): ReactElement {
  const { country, addresses, pickups, towns, contact, priceHoldMinutes, cartPath, shopPath, help } = props;
  const hydrated = useHydrated(useCartStore);
  const lines = useCartStore((state) => state.lines);
  const setPlaced = useCheckoutStore((state) => state.setPlaced);
  const [requestId] = useState(() => crypto.randomUUID());
  const [methodCode, setMethodCode] = useState<MethodView["code"]>();
  const [priced, setPriced] = useState<{ readonly key: string; readonly result: DeliveryViewResult } | null>(null);
  const [attempt, setAttempt] = useState(0);

  const defaults: Fields = {
    kind: addresses.length > 0 ? "saved" : "new",
    addressId: addresses[0]?.id ?? "",
    zoneId: pickups[0]?.zoneId ?? "",
    recipientName: contact.name,
    phone: contact.phone,
    town: "",
    details: "",
    landmark: "",
  };
  const latest = priced?.result.ok ? priced.result.view : null;
  const { form, onSubmit, pending, result } = useActionForm(
    deliverySchema,
    (delivery) => {
      setPlaced(requestId);
      const missing = new Set(latest?.cart.missing);
      return submitOrder(country, {
        requestId,
        basket: basketOf(lines.filter(({ productId }) => !missing.has(productId))),
        delivery,
        methodCode: latest?.mode === "pay" ? latest.methodCode : undefined,
        shownTotalMinor: latest?.mode === "pay" ? latest.totalMinor : null,
      });
    },
    defaults as DefaultValues<DeliveryInput>,
    // Refused, usually because a price or stock changed: load the new figures.
    { onDone: (outcome) => (outcome?.ok ? undefined : setAttempt((count) => count + 1)) },
  );
  const values = form.watch() as Partial<Fields>; // the form keeps every field, whichever kind is chosen
  const errors = form.formState.errors as Partial<Record<keyof Fields, { readonly message?: string }>>;
  const set = (field: keyof Fields, value: string): void => form.setValue(field as "kind", value as "new", { shouldValidate: form.formState.isSubmitted });

  const destination = destinationOf(values, addresses);
  const requestKey = destination && lines.length > 0 ? JSON.stringify({ basket: basketOf(lines), destination, methodCode }) : null;
  const effectKey = requestKey && `${attempt}:${requestKey}`;

  useEffect(() => {
    if (!hydrated || !requestKey || !effectKey) return;
    let current = true;
    void priceDelivery(country, JSON.parse(requestKey)).then((answer) => {
      if (current) setPriced({ key: effectKey, result: answer });
    });
    return () => {
      current = false;
    };
  }, [hydrated, requestKey, effectKey, country]);

  if (hydrated && lines.length === 0 && !pending) {
    return (
      <EmptyState title="Your cart is empty" action={<ButtonLink href={shopPath}>Shop parts</ButtonLink>}>
        Add something to your cart first.
      </EmptyState>
    );
  }

  // Old figures stay on screen, dimmed and not payable, until the new ones arrive.
  const updating = effectKey !== null && priced?.key !== effectKey;
  const view = destination ? latest : null;
  const choose = (kind: Fields["kind"], field?: keyof Fields, value = ""): void => {
    set("kind", kind);
    if (field) set(field, value);
  };

  return (
    <CheckoutColumns
      main={
        <>
          <Panel as="h1" title="Deliver to">
            <form id={FORM_ID} onSubmit={onSubmit} noValidate className="flex flex-col gap-3">
              <fieldset className="grid gap-3 sm:grid-cols-2">
                <legend className="sr-only">Where should we deliver?</legend>
                {addresses.map((address) => (
                  <OptionCard key={address.id} name="destination" value={address.id} checked={values.kind === "saved" && values.addressId === address.id} onSelect={(id) => choose("saved", "addressId", id)}>
                    <OptionText title={`${address.label}, ${address.town}`} detail={address.summary} />
                  </OptionCard>
                ))}
                <OptionCard name="destination" value="new" checked={values.kind === "new"} onSelect={() => choose("new")}>
                  <OptionText title={addresses.length > 0 ? "Another address" : "Deliver to my address"} detail="Nairobi and other towns in Kenya" />
                </OptionCard>
                {pickups.map((pickup) => (
                  <OptionCard key={pickup.zoneId} name="destination" value={pickup.zoneId} checked={values.kind === "pickup" && values.zoneId === pickup.zoneId} onSelect={(id) => choose("pickup", "zoneId", id)}>
                    <OptionText title={pickup.name} detail={pickup.detail} />
                  </OptionCard>
                ))}
              </fieldset>
              {values.kind === "saved" ? null : (
                <div className="grid gap-4 pt-1 sm:grid-cols-2">
                  <Input label={values.kind === "pickup" ? "Who collects it" : "Who receives it"} autoComplete="name" error={errors.recipientName?.message} {...form.register("recipientName")} />
                  <Input label="Phone" type="tel" autoComplete="tel" placeholder="0712 345 678" error={errors.phone?.message} {...form.register("phone")} />
                </div>
              )}
              {values.kind === "new" ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Select label="Town / city" placeholder="Choose a town" options={towns.map((town) => ({ value: town, label: town }))} value={values.town ?? ""} error={errors.town?.message} onChange={(town) => set("town", town)} />
                  <Input label="Estate, street and house" autoComplete="street-address" error={errors.details?.message} {...form.register("details")} />
                  <Input label="Landmark (optional)" fieldClassName="sm:col-span-2" placeholder="Near Naivas" error={errors.landmark?.message} {...form.register("landmark")} />
                </div>
              ) : null}
            </form>
          </Panel>
          {view?.mode === "pay" && view.methods.length > 0 ? <ShippingMethods view={view} chosen={chosenMethod(view, updating ? methodCode : undefined)} onSelect={setMethodCode} /> : null}
          {view?.mode === "pay" ? <FinalPriceNote fromDubai={view.methods.length > 0} /> : null}
        </>
      }
      side={
        <>
          <Panel title="Order summary">
            <div aria-busy={updating} className={updating && view ? "opacity-60" : undefined}>
              <Summary view={view} waiting={destination !== null} />
            </div>
            {priced && !priced.result.ok && !updating ? <FormAlert tone="error" className="mt-3">{priced.result.error}</FormAlert> : null}
            <div className="mt-4 flex flex-col gap-3">
              <ResultMessage result={result} />
              <Button type="submit" form={FORM_ID} size="lg" block disabled={pending || updating || !hydrated} aria-busy={pending}>
                {buttonLabel(pending, view)}
              </Button>
              {view?.mode === "pay" ? (
                <p className="text-center text-label text-gray-500">
                  Price held for {priceHoldMinutes} minutes. The exchange rate stays locked for this order while you pay.
                </p>
              ) : null}
              <Link href={cartPath} className="text-center text-body-s font-bold text-red-600 hover:text-red-700">
                Change items in your cart
              </Link>
            </div>
          </Panel>
          {help}
        </>
      }
    />
  );
}

/** The customer's click shows at once; the server's answer then confirms it, or falls back when that method cannot be used. */
function chosenMethod(view: PayView, clicked?: MethodView["code"]): MethodView["code"] | undefined {
  return clicked && view.methods.some(({ code, available }) => code === clicked && available) ? clicked : view.methodCode;
}

function buttonLabel(pending: boolean, view: DeliveryView | null): string {
  if (pending) return "Placing your order";
  return view?.mode === "quote" ? "Send quote request" : "Continue to payment";
}

function OptionText({ title, detail }: { readonly title: string; readonly detail: string }): ReactElement {
  return (
    <span className="min-w-0">
      <span className="block text-body-s font-bold">{title}</span>
      <span className="block text-label text-gray-500">{detail}</span>
    </span>
  );
}

function itemPrice(item: CartItemView): string {
  return item.needsQuote ? "On quote" : formatMoney(item.unitPriceMinor * item.quantity);
}

function Summary({ view, waiting }: { readonly view: DeliveryView | null; readonly waiting: boolean }): ReactElement {
  if (!view) return <p className="text-body-s text-gray-500">{waiting ? "Working out your price" : "Choose a town to see shipping, duty and delivery."}</p>;
  return (
    <>
      <ul className="mb-3 divide-y divide-gray-200 border-b border-gray-200">
        {view.cart.items.map((item) => (
          <li key={item.productId} className="py-2.5">
            <ItemRow
              name={item.name}
              imageUrl={item.imageUrl}
              detail={`Qty ${item.quantity}, ${item.fromDubai ? "ships from Dubai" : "in Nairobi stock"}`}
              trailing={<span className="text-body-s font-semibold whitespace-nowrap">{itemPrice(item)}</span>}
            />
          </li>
        ))}
      </ul>
      {view.mode === "pay" ? (
        <PriceSummary rows={view.rows} totalMinor={view.totalMinor} arrives={view.arrives} />
      ) : (
        <div className="flex gap-3">
          <Icon name="truck" size={20} className="mt-0.5 text-red-600" />
          <p className="text-body-s text-gray-700">
            <span className="block font-bold text-black-900">This order needs a quote</span>
            Send it without paying. We reply with the full price and arrival dates, and you have 48 hours to pay or decline.
          </p>
        </div>
      )}
    </>
  );
}

function ShippingMethods({ view, chosen, onSelect }: { readonly view: PayView; readonly chosen?: MethodView["code"]; readonly onSelect: (code: MethodView["code"]) => void }): ReactElement {
  return (
    <Panel
      title="Shipping from Dubai"
      action={
        <span className="flex items-center gap-2 text-body-s text-gray-500">
          <Icon name="box" size={16} />
          Chargeable weight {view.weight}
        </span>
      }
    >
      <p className="mb-3 text-body-s text-gray-500">Your parts ship from our Dubai warehouse. Choose how fast you need them.</p>
      <fieldset className="flex flex-col gap-2.5">
        <legend className="sr-only">Shipping method</legend>
        {view.methods.map((method) => {
          return (
            <OptionCard key={method.code} name="method" value={method.code} checked={method.code === chosen} disabled={!method.available} onSelect={() => onSelect(method.code)}>
              <span className="hidden size-11 shrink-0 items-center justify-center rounded-sm bg-gray-100 sm:flex">
                <Icon name={method.icon} size={20} className={method.code === chosen ? "text-red-600" : undefined} />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-x-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2 text-body font-bold">
                    {method.name}
                    {method.recommended ? <Badge tone="red">Recommended</Badge> : null}
                  </span>
                  <span className="block text-body-s text-gray-500">{method.unavailableReason ?? method.description}</span>
                </span>
                {method.available ? (
                  <span className="shrink-0 sm:text-right">
                    <span className="block text-body font-bold">{method.cost}</span>
                    <span className="flex items-center gap-1 text-label font-semibold text-green-700">
                      <Icon name="calendar" size={14} />
                      Arrives {method.arrives}
                    </span>
                  </span>
                ) : null}
              </span>
            </OptionCard>
          );
        })}
      </fieldset>
      <DeliverySteps legs={view.legs} methodName={view.methodName ?? ""} />
    </Panel>
  );
}

function DeliverySteps({ legs, methodName }: { readonly legs: readonly LegView[]; readonly methodName: string }): ReactElement {
  return (
    <div className="mt-5 rounded-md border border-gray-200 bg-gray-50 p-4 md:p-5">
      <h3 className="mb-3 text-body-s font-bold">Delivery steps, {methodName}</h3>
      <ol className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {legs.map((leg) => (
          <li key={leg.label} className="flex flex-col items-center gap-1 text-center">
            <span className="flex size-10 items-center justify-center rounded-full bg-black-900 text-white">
              <Icon name={leg.icon} size={18} />
            </span>
            <span className="text-body-s font-bold">{leg.label}</span>
            <span className="text-label text-gray-500">{leg.days}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function FinalPriceNote({ fromDubai }: { readonly fromDubai: boolean }): ReactElement {
  return (
    <p className="flex items-start gap-3 rounded-md border border-green-200 bg-green-50 p-4 text-body-s text-gray-700 md:p-5">
      <Icon name="check" size={18} className="mt-px text-green-700" />
      <span>
        <strong className="text-black-900">This is your final price.</strong>{" "}
        {fromDubai ? "Shipping, import duty, VAT and clearing are all included, with nothing more to pay when your parcel arrives." : "VAT is included, with nothing more to pay when your order arrives."} Payments are processed securely by Paystack
        (M-Pesa or card).
      </span>
    </p>
  );
}
