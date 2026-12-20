"use client";

import Link from "next/link";
import { type ReactElement, useRef } from "react";
import { Icon } from "@/components/ui/icon";
import type { NavItem } from "./site-header";

interface MobileMenuProps {
  /** Plain data from the server: client components cannot receive functions. */
  readonly links: readonly NavItem[];
  readonly storeName: string;
}

/** Hamburger menu on mobile. Native <dialog>: focus is trapped and Escape closes it. */
export function MobileMenu({ links, storeName }: MobileMenuProps): ReactElement {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = (): void => dialog.current?.close();
  return (
    <>
      <button type="button" className="md:hidden" aria-label="Open menu" onClick={() => dialog.current?.showModal()}>
        <Icon name="menu" />
      </button>
      <dialog
        ref={dialog}
        aria-label={`${storeName} menu`}
        className="m-0 h-full max-h-none w-[85vw] max-w-sm bg-white p-0 opacity-0 transition-opacity duration-150 backdrop:bg-black-950/50 open:opacity-100 starting:open:opacity-0"
        onClick={(event) => {
          if (event.target === dialog.current) close();
        }}
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
          <span className="font-display text-h3 font-extrabold">Menu</span>
          <button type="button" aria-label="Close menu" onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        <nav aria-label="Menu">
          <ul>
            {links.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={close}
                  className="flex items-center justify-between border-b border-gray-100 px-4 py-3.5 text-body font-semibold hover:text-red-600"
                >
                  {item.label}
                  <Icon name="chevronRight" size={18} className="text-gray-400" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </dialog>
    </>
  );
}
