import Link from "next/link";
import type { ReactElement } from "react";
import { ChipRow, chipClass } from "@/components/ui/chip";
import { Dropdown } from "@/components/ui/dropdown";
import { type CatalogueQuery, SORT_LABELS, type SortKey, toSearchParams } from "@/lib/catalogue-query";
import { AutoSubmitForm } from "./auto-submit-form";
import { ClearVehicleLink } from "./vehicle-sync";

export interface Chip {
  readonly label: string;
  readonly href: string;
  readonly active: boolean;
  /** The link also forgets the selected vehicle (a make chip that the saved vehicle does not belong to). */
  readonly clearsVehicle?: boolean;
}

/** Quick filter chips ("All makes", "Toyota"...), one line that scrolls sideways (D-79). */
export function FilterChips({ chips, className }: { readonly chips: readonly Chip[]; readonly className?: string }): ReactElement {
  return (
    <ChipRow aria-label="Quick filters" className={className}>
      {chips.map((chip) => (
        <li key={chip.label} className="shrink-0">
          {chip.clearsVehicle ? (
            <ClearVehicleLink href={chip.href} className={chipClass(chip.active)} aria-current={chip.active ? "true" : undefined}>
              {chip.label}
            </ClearVehicleLink>
          ) : (
            <Link href={chip.href} aria-current={chip.active ? "true" : undefined} className={chipClass(chip.active)}>
              {chip.label}
            </Link>
          )}
        </li>
      ))}
    </ChipRow>
  );
}

const SORT_OPTIONS = (Object.keys(SORT_LABELS) as SortKey[]).map((key) => ({ value: key, label: SORT_LABELS[key] }));

/** "Sort by" dropdown. A GET form that keeps every other filter; choosing applies at once. */
export function SortForm({ action, query }: { readonly action: string; readonly query: CatalogueQuery }): ReactElement {
  const keep = toSearchParams({ ...query, sort: "featured", page: 1 });
  return (
    <AutoSubmitForm key={toSearchParams(query).toString()} action={action} className="flex min-w-0 items-center gap-3">
      {[...keep.entries()].map(([name, value], index) => (
        <input key={`${name}-${index}`} type="hidden" name={name} value={value} />
      ))}
      {/* Hidden on phones, where it would push the dropdown off the screen (D-91); screen readers get the label from the Dropdown. */}
      <span className="hidden text-body-s whitespace-nowrap text-gray-500 sm:inline" aria-hidden>
        Sort by
      </span>
      <Dropdown label="Sort by" name="sort" options={SORT_OPTIONS} defaultValue={query.sort} submitOnChange className="w-44 min-w-0" />
      <noscript>
        <button type="submit" className="h-11 rounded-sm bg-black-900 px-3 text-body-s font-bold text-white">
          Sort
        </button>
      </noscript>
    </AutoSubmitForm>
  );
}
