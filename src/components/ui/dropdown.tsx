"use client";

import {
  type KeyboardEvent,
  type ReactElement,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/cn";
import { controlClass } from "./control";
import { Icon } from "./icon";

export interface DropdownOption {
  readonly value: string;
  readonly label: string;
}

/** Lists with more options than this get a search box (owner rule, decisions.md D-39). */
export const SEARCH_THRESHOLD = 6;

export function isSearchable(optionCount: number): boolean {
  return optionCount > SEARCH_THRESHOLD;
}

/** Case-insensitive "contains" match on the label; an empty query keeps every option. */
export function filterOptions(options: readonly DropdownOption[], query: string): readonly DropdownOption[] {
  const needle = query.trim().toLocaleLowerCase();
  if (!needle) return options;
  return options.filter((option) => option.label.toLocaleLowerCase().includes(needle));
}

export interface DropdownProps {
  readonly options: readonly DropdownOption[];
  /** Accessible name, e.g. "Make". Shown by the surrounding Field, or read by screen readers only. */
  readonly label: string;
  /** Id of a visible label element (set by Field). Without it the label is rendered for screen readers only. */
  readonly labelledBy?: string;
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onChange?: (value: string) => void;
  /** Form field name: the value is posted through a hidden input, so the Dropdown works in plain forms. */
  readonly name?: string;
  /** Shown when no option is selected. */
  readonly placeholder?: string;
  readonly id?: string;
  readonly describedBy?: string;
  readonly invalid?: boolean;
  readonly disabled?: boolean;
  /** Submit the surrounding form as soon as a value is chosen (e.g. "Sort by"). */
  readonly submitOnChange?: boolean;
  readonly className?: string;
  readonly triggerClassName?: string;
}

/**
 * The one dropdown used across the store and admin (D-39). It is a button that opens a listbox.
 * Lists of more than SEARCH_THRESHOLD options show a search box that filters as you type.
 * Keyboard: arrows move, Enter picks, Escape closes; focus returns to the button.
 */
export function Dropdown({
  options,
  label,
  labelledBy,
  value,
  defaultValue,
  onChange,
  name,
  placeholder = "Select",
  id,
  describedBy,
  invalid,
  disabled,
  submitOnChange,
  className,
  triggerClassName,
}: DropdownProps): ReactElement {
  const baseId = useId();
  const triggerId = id ?? `${baseId}-trigger`;
  const ownLabelId = `${baseId}-label`;
  const valueId = `${baseId}-value`;
  const listId = `${baseId}-list`;
  const optionId = (index: number): string => `${baseId}-option-${index}`;

  const [internalValue, setInternalValue] = useState(defaultValue ?? "");
  const current = value ?? internalValue;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const hiddenRef = useRef<HTMLInputElement>(null);

  const searchable = isSearchable(options.length);
  const visible = useMemo(() => filterOptions(options, query), [options, query]);
  const selected = options.find((option) => option.value === current);

  // Move focus into the open list (or its search box).
  useEffect(() => {
    if (!open) return;
    (searchable ? searchRef.current : listRef.current)?.focus();
  }, [open, searchable]);

  // Keep the highlighted option in view.
  useEffect(() => {
    if (!open) return;
    document.getElementById(optionId(active))?.scrollIntoView?.({ block: "nearest" });
    // optionId only depends on baseId, which never changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, active]);

  // A click anywhere else closes the list.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent): void => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  function openList(): void {
    setQuery("");
    setActive(Math.max(0, options.findIndex((option) => option.value === current)));
    setOpen(true);
  }

  function close(returnFocus: boolean): void {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  }

  function choose(next: string): void {
    if (value === undefined) setInternalValue(next);
    onChange?.(next);
    close(true);
    if (submitOnChange && hiddenRef.current) {
      // Set the value now: React updates the hidden input only after this handler returns.
      hiddenRef.current.value = next;
      hiddenRef.current.form?.requestSubmit();
    }
  }

  function onTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>): void {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      openList();
    }
  }

  /** Keys handled while the list is open, in the search box or the list itself. */
  const listKeyHandlers: Readonly<Record<string, (event: KeyboardEvent<HTMLElement>) => void>> = {
    ArrowDown: (event) => {
      event.preventDefault();
      setActive((index) => Math.min(index + 1, visible.length - 1));
    },
    ArrowUp: (event) => {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    },
    // In the search box Home and End move the text cursor instead.
    Home: (event) => {
      if (searchable) return;
      event.preventDefault();
      setActive(0);
    },
    End: (event) => {
      if (searchable) return;
      event.preventDefault();
      setActive(visible.length - 1);
    },
    Enter: (event) => {
      event.preventDefault();
      const option = visible[active];
      if (option) choose(option.value);
    },
    Escape: (event) => {
      event.preventDefault();
      close(true);
    },
    Tab: () => close(false),
  };

  function onListKeyDown(event: KeyboardEvent<HTMLElement>): void {
    listKeyHandlers[event.key]?.(event);
  }

  const activeId = visible[active] ? optionId(active) : undefined;

  return (
    <div ref={wrapperRef} className={cn("relative", className)}>
      {labelledBy ? null : (
        <span id={ownLabelId} className="sr-only">
          {label}
        </span>
      )}
      {name ? <input ref={hiddenRef} type="hidden" name={name} value={current} /> : null}
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-labelledby={`${labelledBy ?? ownLabelId} ${valueId}`}
        aria-describedby={describedBy}
        // Buttons cannot carry aria-invalid; the error text reaches screen readers through describedBy.
        data-invalid={invalid || undefined}
        disabled={disabled}
        onClick={() => (open ? close(true) : openList())}
        onKeyDown={onTriggerKeyDown}
        className={cn(controlClass, "flex h-11 items-center justify-between gap-2 text-left data-invalid:border-red-600", triggerClassName)}
      >
        <span id={valueId} className={cn("truncate", selected ? null : "text-gray-500")}>
          {selected?.label ?? placeholder}
        </span>
        <Icon name="chevronDown" size={16} className="text-gray-500" />
      </button>

      {open ? (
        <div className="absolute top-full left-0 z-30 mt-1 w-max max-w-80 min-w-full rounded-sm border border-gray-200 bg-white shadow-lg transition-opacity duration-150 starting:opacity-0 motion-reduce:transition-none">
          {searchable ? (
            <div className="border-b border-gray-200 p-2">
              <label className="relative flex items-center">
                <span className="sr-only">Search {label.toLocaleLowerCase()}</span>
                <Icon name="search" size={16} className="pointer-events-none absolute left-2.5 text-gray-500" />
                <input
                  ref={searchRef}
                  type="text"
                  role="combobox"
                  aria-expanded
                  aria-controls={listId}
                  aria-autocomplete="list"
                  aria-activedescendant={activeId}
                  autoComplete="off"
                  value={query}
                  placeholder="Type to search"
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setActive(0);
                  }}
                  onKeyDown={onListKeyDown}
                  className="h-9 w-full rounded-xs border border-gray-300 pr-2 pl-8 text-body-s placeholder:text-gray-500 focus:border-black-900 focus:outline-none"
                />
              </label>
            </div>
          ) : null}
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={label}
            tabIndex={searchable ? -1 : 0}
            aria-activedescendant={searchable ? undefined : activeId}
            onKeyDown={searchable ? undefined : onListKeyDown}
            className="max-h-64 overflow-y-auto py-1 focus:outline-none"
          >
            {visible.length === 0 ? (
              <li role="presentation" className="px-3 py-2 text-body-s text-gray-500">
                No matches
              </li>
            ) : (
              visible.map((option, index) => {
                const isSelected = option.value === current;
                return (
                  <li
                    key={option.value}
                    id={optionId(index)}
                    role="option"
                    aria-selected={isSelected}
                    // Keep focus in the search box or list while clicking.
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => choose(option.value)}
                    className={cn(
                      "flex cursor-pointer items-center justify-between gap-3 px-3 py-2 text-body-s text-black-900",
                      index === active && "bg-gray-100",
                      isSelected && "font-semibold",
                    )}
                  >
                    <span>{option.label}</span>
                    {isSelected ? <Icon name="tick" size={16} className="text-red-600" /> : null}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
