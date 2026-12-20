import Link from "next/link";
import type { ReactElement } from "react";
import { Dropdown } from "@/components/ui/dropdown";
import { AutoSubmitForm } from "./auto-submit-form";
import { cn } from "@/lib/cn";
import { type CatalogueQuery, SORT_LABELS, type SortKey, toSearchParams } from "@/lib/catalogue-query";

export interface Chip {
  readonly label: string;
  readonly href: string;
  readonly active: boolean;
}

/** Quick filter chips ("All makes", "Toyota"...). Pill shape is allowed for filter chips only (CLAUDE.md section 4). */
export function FilterChips({ chips }: { readonly chips: readonly Chip[] }): ReactElement {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Quick filters">
      {chips.map((chip) => (
        <li key={chip.label}>
          <Link
            href={chip.href}
            aria-current={chip.active ? "true" : undefined}
            className={cn(
              "inline-flex h-10 items-center rounded-full border px-4 text-body-s font-semibold transition-colors duration-150",
              chip.active ? "border-black-900 bg-black-900 text-white" : "border-gray-300 bg-white text-black-900 hover:border-black-900",
            )}
          >
            {chip.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

const SORT_OPTIONS = (Object.keys(SORT_LABELS) as SortKey[]).map((key) => ({ value: key, label: SORT_LABELS[key] }));

/** "Sort by" dropdown. A GET form that keeps every other filter; choosing applies at once. */
export function SortForm({ action, query }: { readonly action: string; readonly query: CatalogueQuery }): ReactElement {
  const keep = toSearchParams({ ...query, sort: "featured", page: 1 });
  return (
    <AutoSubmitForm key={toSearchParams(query).toString()} action={action} className="flex items-center gap-3">
      {[...keep.entries()].map(([name, value], index) => (
        <input key={`${name}-${index}`} type="hidden" name={name} value={value} />
      ))}
      <span className="text-body-s text-gray-500" aria-hidden>
        Sort by
      </span>
      <Dropdown label="Sort by" name="sort" options={SORT_OPTIONS} defaultValue={query.sort} submitOnChange className="w-44" />
      <noscript>
        <button type="submit" className="h-11 rounded-sm bg-black-900 px-3 text-body-s font-bold text-white">
          Sort
        </button>
      </noscript>
    </AutoSubmitForm>
  );
}
