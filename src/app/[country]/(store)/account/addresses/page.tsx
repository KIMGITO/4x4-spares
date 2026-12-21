import type { Metadata } from "next";
import { type ReactElement, Suspense } from "react";
import { AccountCard, AccountHeading } from "@/components/account/account-heading";
import { AddressForm, EditAddress, EMPTY_ADDRESS } from "@/components/account/address-forms";
import { Icon } from "@/components/ui/icon";
import { StatusTag } from "@/components/ui/tag";
import { toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { requireCustomer } from "@/server/auth/customer";
import { getAddresses, getDeliveryTowns } from "@/server/account/queries";
import { deleteAddress, makeDefaultAddress, saveAddress } from "../actions";

type Props = PageProps<"/[country]/account/addresses">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  return pageMetadata({ title: "Addresses", description: "Your saved delivery addresses.", path: paths(toCountryCode(country)).addresses, noindex: true });
}

const LEAD = "Saved addresses are offered at checkout.";

/** Addresses (D-77): reused at checkout in Phase 4. */
export default function AddressesPage({ params }: Props): ReactElement {
  return (
    <Suspense fallback={<AccountHeading title="Addresses" lead={LEAD} />}>
      <Addresses params={params} />
    </Suspense>
  );
}

async function Addresses({ params }: Pick<Props, "params">): Promise<ReactElement> {
  const country = toCountryCode((await params).country);
  const p = paths(country);
  const customer = await requireCustomer(country, p.addresses);
  const [addresses, towns] = await Promise.all([getAddresses(customer.id, country), getDeliveryTowns(country)]);
  return (
    <>
      <AccountHeading title="Addresses" lead={LEAD} />
      {addresses.length > 0 ? (
        <ul className="grid gap-4 xl:grid-cols-2">
          {addresses.map((address) => (
            <li key={address.id} className="flex flex-wrap items-start gap-3 rounded-md border border-gray-200 bg-white p-5">
              <Icon name="pin" size={20} className="mt-0.5 text-red-600" />
              <div className="min-w-0 flex-1 text-body-s text-gray-700">
                <p className="flex flex-wrap items-center gap-2 text-body font-bold text-black-900">
                  {address.label}
                  {address.isDefault ? <StatusTag tone="black">Default</StatusTag> : null}
                </p>
                <p className="mt-1">{address.recipientName}, {address.phoneNumber}</p>
                <p>{address.details}, {address.town}</p>
                {address.landmark ? <p className="text-gray-500">{address.landmark}</p> : null}
              </div>
              <div className="flex w-full flex-wrap items-center gap-4 pl-8">
                <EditAddress
                  label={address.label}
                  towns={towns}
                  action={saveAddress.bind(null, country, address.id)}
                  initial={{ ...address, phone: address.phoneNumber, landmark: address.landmark ?? "" }}
                />
                {address.isDefault ? null : (
                  <form action={makeDefaultAddress.bind(null, country, address.id)}>
                    <button type="submit" className="text-body-s font-bold text-black-900 hover:text-red-600">
                      Make default
                    </button>
                  </form>
                )}
                <form action={deleteAddress.bind(null, country, address.id)}>
                  <button type="submit" className="flex items-center gap-1 text-body-s font-semibold text-gray-500 hover:text-red-600" aria-label={`Delete ${address.label}`}>
                    <Icon name="trash" size={16} />
                    Delete
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
      <AccountCard title={addresses.length ? "Add another address" : "Add your first address"}>
        <AddressForm towns={towns} initial={EMPTY_ADDRESS} action={saveAddress.bind(null, country, null)} submitLabel="Save address" />
      </AccountCard>
    </>
  );
}
