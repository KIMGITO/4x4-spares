"use client";

import type { FormEvent, ReactElement } from "react";
import { formQuery } from "@/components/catalogue/auto-submit-form";
import { Dropdown } from "@/components/ui/dropdown";
import { Icon } from "@/components/ui/icon";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/cn";
import { usePendingNavigation } from "@/stores/navigation-store";

interface SearchFormProps {
  readonly action: string;
  /** Options for the category filter (desktop). */
  readonly categories: readonly {
    readonly slug: string;
    readonly name: string;
  }[];
  readonly compact?: boolean;
  readonly className?: string;
}

/**
 * Header search. A plain GET form, so it works without JavaScript; with it, the search runs inside the
 * app and the button and results show "Searching…" until the results arrive (D-72).
 */
export function SearchForm({ action, categories, compact, className }: SearchFormProps): ReactElement {
  const { navigate, isPending } = usePendingNavigation("search");

  function onSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const query = formQuery(event.currentTarget);
    navigate(query ? `${action}?${query}` : action);
  }

  return (
    <form
      action={action}
      method="get"
      role="search"
      onSubmit={onSubmit}
      aria-busy={isPending || undefined}
      className={cn("flex h-12 rounded-sm border-2 border-red-600 bg-white", className)}
    >
      {compact ? null : (
        <Dropdown
          name="category"
          label="Category"
          defaultValue=""
          options={[{ value: "", label: "All categories" }, ...categories.map((c) => ({ value: c.slug, label: c.name }))]}
          className="rounded-l-xs border-r border-gray-300 bg-gray-100"
          triggerClassName="h-full w-auto min-w-40 rounded-none border-0 bg-transparent pl-4 text-gray-700 hover:border-0"
        />
      )}
      <label className="flex min-w-0 flex-1">
        <span className="sr-only">Search</span>
        <input
          type="search"
          name="q"
          enterKeyHint="search"
          placeholder={compact ? "Search parts or vehicle..." : "Search parts, vehicles, laptops or phones..."}
          className="w-full min-w-0 rounded-l-xs px-4 text-body-s placeholder:text-gray-500 focus:outline-none"
        />
      </label>
      <button
        type="submit"
        disabled={isPending}
        className="flex shrink-0 items-center gap-2 rounded-r-xs bg-red-600 px-4 font-bold whitespace-nowrap text-white hover:bg-red-700 disabled:bg-red-700 md:px-6"
      >
        {isPending ? <Spinner size={18} /> : <Icon name="search" size={18} strokeWidth={2.2} />}
        <span className={compact ? "sr-only" : "text-body"}>{isPending ? "Searching" : "Search"}</span>
      </button>
    </form>
  );
}
