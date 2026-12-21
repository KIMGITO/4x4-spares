"use client";

import { type CSSProperties, type KeyboardEvent, type ReactElement, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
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

/** Gap between the button and the open list, in px. */
const LIST_GAP = 4;
/** Below this much room under the button the list opens upwards, if there is more room above. */
const MIN_ROOM_BELOW = 280;
/** Keeps the list off the screen edge, in px. */
const EDGE = 8;

/**
 * Where the open list sits: fixed to the viewport, under the button (or above it when there is no room below),
 * never wider than the screen. Fixed positioning in a portal keeps it above every other component (D-66).
 */
export function listPosition(trigger: DOMRect, viewport: { readonly width: number; readonly height: number }): CSSProperties {
  const roomBelow = viewport.height - trigger.bottom;
  const openUp = roomBelow < MIN_ROOM_BELOW && trigger.top > roomBelow;
  const room = (openUp ? trigger.top : roomBelow) - LIST_GAP - EDGE;
  const left = Math.max(EDGE, Math.min(trigger.left, viewport.width - EDGE - trigger.width));
  return {
    position: "fixed",
    left,
    minWidth: trigger.width,
    maxWidth: viewport.width - left - EDGE,
    maxHeight: Math.max(120, room),
    ...(openUp ? { bottom: viewport.height - trigger.top + LIST_GAP } : { top: trigger.bottom + LIST_GAP }),
  };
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
 * Opened by touch, the search box waits for a tap, so the phone keyboard does not cover the list (D-91).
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
  const panelRef = useRef<HTMLDivElement>(null);
  const hiddenRef = useRef<HTMLInputElement>(null);
  const openedByTouch = useRef(false);
  const [position, setPosition] = useState<CSSProperties | null>(null);
  // Where the open list is attached: the page, or the modal dialog the dropdown sits in.
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);

  const searchable = isSearchable(options.length);
  const visible = useMemo(() => filterOptions(options, query), [options, query]);
  const selected = options.find((option) => option.value === current);

  // Place the list next to the button, and keep it there while the page scrolls or resizes.
  useLayoutEffect(() => {
    if (!open) return;
    const place = (): void => {
      const trigger = triggerRef.current;
      if (!trigger) return;
      // Inside a modal dialog the list must join the dialog's top layer, or it would sit underneath it.
      setPortalTarget(trigger.closest("dialog") ?? document.body);
      setPosition(listPosition(trigger.getBoundingClientRect(), { width: window.innerWidth, height: window.innerHeight }));
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  // Move focus into the open list once it is placed; into its search box only when opened by mouse or keyboard.
  useEffect(() => {
    if (!open || !position) return;
    (searchable && !openedByTouch.current ? searchRef.current : listRef.current)?.focus({ preventScroll: true });
    // Focus once per opening, not on every reposition.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, searchable, position === null]);

  // Keep the highlighted option in view. Scrolls the list only: scrollIntoView would move the page as well.
  useEffect(() => {
    const list = listRef.current;
    const option = document.getElementById(optionId(active));
    if (!open || !list || !option) return;
    const listBox = list.getBoundingClientRect();
    const box = option.getBoundingClientRect();
    if (box.top < listBox.top) list.scrollTop -= listBox.top - box.top;
    else if (box.bottom > listBox.bottom) list.scrollTop += box.bottom - listBox.bottom;
    // optionId only depends on baseId, which never changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, active, position === null]);

  // A finger dragged over the open list scrolls the list, never the page behind it.
  useEffect(() => {
    const panel = panelRef.current;
    if (!open || !panel) return;
    const onTouchMove = (event: TouchEvent): void => {
      const list = listRef.current;
      const scrollsList = list?.contains(event.target as Node) && list.scrollHeight > list.clientHeight;
      if (!scrollsList && event.touches.length === 1) event.preventDefault();
    };
    // React's own touch handlers are passive and cannot stop the page from scrolling.
    panel.addEventListener("touchmove", onTouchMove, { passive: false });
    return () => panel.removeEventListener("touchmove", onTouchMove);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, position === null]);

  // A click anywhere else closes the list.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent): void => {
      const target = event.target as Node;
      if (!wrapperRef.current?.contains(target) && !panelRef.current?.contains(target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  function openList(): void {
    setQuery("");
    setPosition(null);
    setActive(
      Math.max(
        0,
        options.findIndex((option) => option.value === current),
      ),
    );
    setOpen(true);
  }

  function close(returnFocus: boolean): void {
    setOpen(false);
    setPosition(null);
    if (returnFocus) triggerRef.current?.focus({ preventScroll: true });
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
    openedByTouch.current = false;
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
    // Back to the button first, so Tab carries on from there rather than from the end of the page where the list lives.
    Tab: () => close(true),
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
        onPointerDown={(event) => {
          openedByTouch.current = event.pointerType === "touch";
        }}
        onClick={() => (open ? close(true) : openList())}
        onKeyDown={onTriggerKeyDown}
        className={cn(controlClass, "flex h-11 items-center justify-between gap-2 text-left data-invalid:border-red-600", triggerClassName)}
      >
        <span id={valueId} className={cn("truncate", selected ? null : "text-gray-500")}>
          {selected?.label ?? placeholder}
        </span>
        <Icon name="chevronDown" size={16} className="text-gray-500" />
      </button>

      {open && position && portalTarget
        ? createPortal(
            <div
              ref={panelRef}
              style={position}
              className="z-[100] flex w-max flex-col rounded-sm border border-gray-200 bg-white shadow-lg transition-opacity duration-150 starting:opacity-0 motion-reduce:transition-none sm:max-w-80"
            >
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
                      // 16px on phones: iOS zooms the whole page into inputs with smaller text.
                      className="h-9 w-full rounded-xs border border-gray-300 pr-2 pl-8 text-body sm:text-body-s placeholder:text-gray-500 focus:border-black-900 focus:outline-none"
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
                aria-activedescendant={activeId}
                onKeyDown={onListKeyDown}
                className="max-h-44 min-h-0 flex-1 overflow-y-auto overscroll-contain py-1 focus:outline-none sm:max-h-64"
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
            </div>,
            portalTarget,
          )
        : null}
    </div>
  );
}
