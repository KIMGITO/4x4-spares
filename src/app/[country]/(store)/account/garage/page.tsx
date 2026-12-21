import type { Metadata } from "next";
import { type ReactElement, Suspense } from "react";
import { AccountCard, AccountHeading } from "@/components/account/account-heading";
import { AddVehicleForm, ShopForVehicle } from "@/components/account/garage-forms";
import { Icon } from "@/components/ui/icon";
import { toCountryCode } from "@/lib/countries";
import { paths } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { requireCustomer } from "@/server/auth/customer";
import { getGarage } from "@/server/account/queries";
import { getVehicles } from "@/server/catalogue/queries";
import { addGarageVehicle, removeGarageVehicle } from "../actions";

type Props = PageProps<"/[country]/account/garage">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  return pageMetadata({ title: "My garage", description: "Your saved vehicles.", path: paths(toCountryCode(country)).garage, noindex: true });
}

const LEAD = "Save your vehicles to see only parts that fit them.";

/** My garage (screen 11; flows.md, Find a part step 4). */
export default function GaragePage({ params }: Props): ReactElement {
  return (
    <Suspense fallback={<AccountHeading title="My garage" lead={LEAD} />}>
      <Garage params={params} />
    </Suspense>
  );
}

async function Garage({ params }: Pick<Props, "params">): Promise<ReactElement> {
  const country = toCountryCode((await params).country);
  const p = paths(country);
  const customer = await requireCustomer(country, p.garage);
  const [garage, vehicles] = await Promise.all([getGarage(customer.id), getVehicles()]);
  const count = garage.length;
  return (
    <>
      <AccountHeading title="My garage" lead={LEAD} />
      <AccountCard title={count === 0 ? "No vehicles yet" : `${count} saved ${count === 1 ? "vehicle" : "vehicles"}`}>
        {count === 0 ? (
          <p className="text-body-s text-gray-500">Add your 4x4 below. The vehicle you choose in Find parts is saved here too.</p>
        ) : (
          <ul className="divide-y divide-gray-200">
            {garage.map((entry) => (
              <li key={entry.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                <Icon name="car" size={22} className="text-red-600" />
                <div className="min-w-0 flex-1">
                  <p className="text-body font-bold">
                    {entry.vehicle.make} {entry.vehicle.model}
                  </p>
                  <p className="text-label text-gray-500">
                    {entry.year ?? `Any year, ${entry.vehicle.yearFrom} to ${entry.vehicle.yearTo}`}
                    {entry.vehicle.chassisCodes.length ? `, ${entry.vehicle.chassisCodes.join(", ")}` : ""}
                  </p>
                </div>
                <ShopForVehicle vehicle={entry.vehicle} year={entry.year} href={p.vehicle(entry.vehicle.slug)} />
                <form action={removeGarageVehicle.bind(null, country, entry.id)}>
                  <button
                    type="submit"
                    className="flex items-center gap-1 text-body-s font-semibold text-gray-500 hover:text-red-600"
                    aria-label={`Remove ${entry.vehicle.make} ${entry.vehicle.model}`}
                  >
                    <Icon name="trash" size={16} />
                    Remove
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </AccountCard>
      <AccountCard title="Add a vehicle">
        <AddVehicleForm vehicles={vehicles} action={addGarageVehicle.bind(null, country)} />
      </AccountCard>
    </>
  );
}
