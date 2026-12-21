"use client";

import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import { create } from "zustand";

/** What is loading: a new search from the header, or a filter or sort change on a listing. */
export type PendingKind = "search" | "filter";

interface NavigationState {
  readonly pending: PendingKind | null;
  readonly setPending: (pending: PendingKind | null) => void;
}

/**
 * Whether new results are on their way, so the results area can show a loading state (D-72).
 * Client state only: the results themselves come from the server.
 */
export const useNavigationStore = create<NavigationState>()((set) => ({
  pending: null,
  setPending: (pending) => set({ pending }),
}));

/**
 * Navigates inside the app and reports it as pending until the new page has rendered.
 * Returns the function to call and whether this caller's navigation is still pending.
 */
export function usePendingNavigation(kind: PendingKind): {
  readonly navigate: (href: string, options?: { readonly scroll?: boolean }) => void;
  readonly isPending: boolean;
} {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const setPending = useNavigationStore((state) => state.setPending);

  useEffect(() => {
    if (!isPending) return;
    setPending(kind);
    return () => setPending(null);
  }, [isPending, kind, setPending]);

  return {
    isPending,
    navigate: (href, options) => startTransition(() => router.push(href, { scroll: options?.scroll ?? true })),
  };
}
