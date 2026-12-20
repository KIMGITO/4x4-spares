"use client";

import { type KeyboardEvent, type ReactElement, type ReactNode, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export interface TabItem {
  readonly id: string;
  readonly label: string;
  readonly content: ReactNode;
}

/**
 * Tabs (product page: Description, Specifications...). Every panel is in the HTML, so search engines
 * and visitors without JavaScript get all content; inactive panels are hidden.
 */
export function Tabs({ items, className }: { readonly items: readonly TabItem[]; readonly className?: string }): ReactElement {
  const baseId = useId();
  const [active, setActive] = useState(items[0]?.id ?? "");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    const index = items.findIndex((item) => item.id === active);
    const step: Readonly<Record<string, number>> = { ArrowRight: 1, ArrowLeft: -1 };
    const delta = step[event.key];
    if (delta === undefined) return;
    event.preventDefault();
    const next = (index + delta + items.length) % items.length;
    const item = items[next];
    if (!item) return;
    setActive(item.id);
    tabRefs.current[next]?.focus();
  }

  return (
    <div className={cn("rounded-md border border-gray-200 bg-white", className)}>
      <div role="tablist" aria-label="Product details" onKeyDown={onKeyDown} className="flex gap-6 overflow-x-auto border-b border-gray-200 px-5">
        {items.map((item, index) => {
          const selected = item.id === active;
          return (
            <button
              key={item.id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${item.id}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(item.id)}
              className={cn(
                "-mb-px shrink-0 border-b-2 py-4 text-body font-semibold transition-colors duration-150",
                selected ? "border-red-600 text-red-600" : "border-transparent text-gray-700 hover:text-black-900",
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {items.map((item) => (
        <div
          key={item.id}
          id={`${baseId}-panel-${item.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${item.id}`}
          hidden={item.id !== active}
          tabIndex={0}
          className="p-5 focus:outline-none"
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}
