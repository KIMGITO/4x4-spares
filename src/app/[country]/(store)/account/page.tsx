import type { Metadata } from "next";
import Link from "next/link";
import { type ReactElement, Suspense } from "react";
import { AccountCard, AccountHeading, EmptyState } from "@/components/account/account-heading";
import { OrderCard } from "@/components/orders/order-card";
import { ButtonLink } from "@/components/ui/button";
import { chipClass, ChipRow } from "@/components/ui/chip";
import { GoogleMark } from "@/components/ui/brand";
import { Icon } from "@/components/ui/icon";
import { StatusTag } from "@/components/ui/tag";
import { COUNTRIES, type CountryCode, toCountryCode } from "@/lib/countries";
import { FILTER_LABELS, matchesFilter, ORDER_FILTERS, type OrderFilter, orderAction, toOrderFilter } from "@/lib/orders/order-status-view";
import { paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { deviceLabel, maskEmail, maskPhone } from "@/lib/sign-in";
import { requireCustomer } from "@/server/auth/customer";
import { getDevices, getGarage, getSignInMethods } from "@/server/account/queries";
import { googleConfigured } from "@/server/auth/index";
import { listMyOrders, type OrderSummary } from "@/server/orders/queries";

type Props = PageProps<"/[country]/account">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  return pageMetadata({ title: "My orders", description: "Your orders, saved vehicles and sign-in settings.", path: paths(toCountryCode(country)).account, noindex: true });
}

const LEAD = "Track your orders and see what you paid";

export default function AccountPage({ params, searchParams }: Props): ReactElement {
  return (
    <Suspense fallback={<AccountHeading title="My orders" lead={LEAD} />}>
      <Overview params={params} searchParams={searchParams} />
    </Suspense>
  );
}

const GARAGE_PREVIEW = 3;

async function Overview({ params, searchParams }: Props): Promise<ReactElement> {
  const country = toCountryCode((await params).country);
  const p = paths(country);
  const customer = await requireCustomer(country, p.account);
  const filter = toOrderFilter((await searchParams).show);
  const [garage, methods, devices, orders] = await Promise.all([getGarage(customer.id), getSignInMethods(customer.id), getDevices(customer.id), listMyOrders(customer.id, country)]);
  return (
    <>
      <AccountHeading title="My orders" lead={LEAD} action={orders.length > 0 ? <OrderFilters active={filter} path={p.account} /> : undefined} />
      <OrderList orders={orders.filter(({ status }) => matchesFilter(status, filter))} anyOrders={orders.length > 0} country={country} />
      <div className="grid gap-5 xl:grid-cols-2">
        <AccountCard
          title="My garage"
          action={
            <Link href={p.garage} className="flex items-center gap-1 text-body-s font-bold text-red-600 hover:text-red-700">
              <Icon name="plus" size={16} />
              Add vehicle
            </Link>
          }
        >
          {garage.length === 0 ? (
            <p className="text-body-s text-gray-500">Save your vehicles to see only parts that fit them.</p>
          ) : (
            <ul className="divide-y divide-gray-200">
              {garage.slice(0, GARAGE_PREVIEW).map((entry) => (
                <li key={entry.id} className="flex items-center gap-3 py-3">
                  <Icon name="car" size={20} className="text-red-600" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-body font-bold">
                      {entry.vehicle.make} {entry.vehicle.model}
                    </p>
                    <p className="text-label text-gray-500">{entry.year ?? `${entry.vehicle.yearFrom} to ${entry.vehicle.yearTo}`}</p>
                  </div>
                  <Link href={p.vehicle(entry.vehicle.slug)} className="flex shrink-0 items-center gap-1 text-body-s font-bold text-red-600 hover:text-red-700">
                    Shop parts
                    <Icon name="arrowRight" size={16} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </AccountCard>
        <AccountCard
          title="Login & security"
          action={
            <Link href={p.security} className="text-body-s font-bold text-red-600 hover:text-red-700">
              Manage
            </Link>
          }
        >
          <ul className="divide-y divide-gray-200">
            {googleConfigured() || methods.google ? (
              <SummaryRow icon={<GoogleMark size={20} />} title="Google account" detail={methods.google && customer.email ? maskEmail(customer.email) : "Not connected"}>
                {methods.google ? <StatusTag tone="green">Connected</StatusTag> : null}
              </SummaryRow>
            ) : null}
            <SummaryRow icon={<Icon name="phone" size={20} />} title="Phone for SMS sign-in" detail={customer.phoneNumber ? maskPhone(customer.phoneNumber) : "Not added"} />
            <SummaryRow
              icon={<Icon name="laptop" size={20} />}
              title="Active devices"
              detail={[...new Set(devices.map((device) => deviceLabel(device.userAgent)))].join(", ") || "This device"}
            />
          </ul>
        </AccountCard>
      </div>
    </>
  );
}

function OrderFilters({ active, path }: { readonly active: OrderFilter; readonly path: string }): ReactElement {
  return (
    <ChipRow aria-label="Show orders">
      {ORDER_FILTERS.map((filter) => (
        <li key={filter}>
          <Link href={filter === "all" ? path : `${path}?show=${filter}`} aria-current={filter === active ? "true" : undefined} className={chipClass(filter === active)}>
            {FILTER_LABELS[filter]}
          </Link>
        </li>
      ))}
    </ChipRow>
  );
}

function OrderList({ orders, anyOrders, country }: { readonly orders: readonly OrderSummary[]; readonly anyOrders: boolean; readonly country: CountryCode }): ReactElement {
  const p = paths(country);
  if (orders.length === 0) {
    return (
      <EmptyState title={anyOrders ? "No orders here" : "No orders yet"} action={<ButtonLink href={p.shop}>Shop parts</ButtonLink>}>
        {anyOrders ? "None of your orders match this filter." : "When you place an order, you can follow it here from Dubai to your door."}
      </EmptyState>
    );
  }
  const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: COUNTRIES[country].timeZone });
  const now = new Date();
  return (
    <ul className="flex flex-col gap-4">
      {orders.map((order) => (
        <li key={order.id}>
          <OrderCard order={{ ...order, placed: date.format(order.createdAt) }} href={p.order(order.id)} action={orderAction(order, p, now)} />
        </li>
      ))}
    </ul>
  );
}

function SummaryRow({ icon, title, detail, children }: { readonly icon: ReactElement; readonly title: string; readonly detail: string; readonly children?: ReactElement | null }): ReactElement {
  return (
    <li className="flex items-center gap-3 py-3">
      <span className="flex w-6 justify-center text-black-900">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-body font-bold">{title}</p>
        <p className="truncate text-label text-gray-500">{detail}</p>
      </div>
      {children}
    </li>
  );
}
