"use client";

import { type ClipboardEvent, type KeyboardEvent, type ReactElement, useRef } from "react";
import { cn } from "@/lib/cn";

interface CodeInputProps {
  /** Digits typed so far, at most `length`. */
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly length: number;
  /** Accessible name of the group, e.g. "6-digit code". */
  readonly label: string;
  readonly invalid?: boolean;
  readonly disabled?: boolean;
  readonly describedBy?: string;
  readonly autoFocus?: boolean;
}

/** Keeps digits only: "48 2-9" -> "4829". */
function digitsOnly(text: string): string {
  return [...text].filter((char) => char >= "0" && char <= "9").join("");
}

/**
 * One box per digit (screen 10). Typing moves to the next box, Backspace to the previous one,
 * and pasting or the phone's SMS autofill fills every box at once.
 */
export function CodeInput({ value, onChange, length, label, invalid, disabled, describedBy, autoFocus }: CodeInputProps): ReactElement {
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const focusBox = (index: number): void => boxes.current[Math.max(0, Math.min(length - 1, index))]?.focus();

  function setFrom(index: number, typed: string): void {
    const digits = digitsOnly(typed);
    if (!digits) return;
    const next = (value.slice(0, index) + digits).slice(0, length);
    onChange(next);
    focusBox(next.length);
  }

  function onKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>): void {
    if (event.key === "Backspace") {
      event.preventDefault();
      const cut = value[index] ? index : index - 1;
      if (cut < 0) return;
      onChange(value.slice(0, cut));
      focusBox(cut);
    } else if (event.key === "ArrowLeft") {
      focusBox(index - 1);
    } else if (event.key === "ArrowRight") {
      focusBox(index + 1);
    }
  }

  function onPaste(index: number, event: ClipboardEvent<HTMLInputElement>): void {
    event.preventDefault();
    setFrom(index, event.clipboardData.getData("text"));
  }

  return (
    <div role="group" aria-label={label} aria-describedby={describedBy} className="flex gap-2 sm:gap-3">
      {Array.from({ length }, (_, index) => (
        <input
          key={index}
          ref={(node) => {
            boxes.current[index] = node;
          }}
          value={value[index] ?? ""}
          onChange={(event) => setFrom(index, event.target.value)}
          onKeyDown={(event) => onKeyDown(index, event)}
          onPaste={(event) => onPaste(index, event)}
          onFocus={(event) => event.target.select()}
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          // Six boxes share one label; each says which digit it is.
          aria-label={`Digit ${index + 1} of ${length}`}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          // Only the next empty box (or the last) takes focus on load.
          autoFocus={autoFocus && index === Math.min(value.length, length - 1)}
          maxLength={length}
          className={cn(
            "h-13 w-full min-w-0 rounded-sm border border-gray-300 bg-white text-center font-display text-h3 font-extrabold text-black-900",
            "focus:border-red-600 focus:outline-none aria-invalid:border-red-600 disabled:bg-gray-100",
          )}
        />
      ))}
    </div>
  );
}
