"use client";

import { useSyncExternalStore } from "react";

interface PersistApi {
  readonly hasHydrated: () => boolean;
  readonly onFinishHydration: (listener: () => void) => () => void;
}

/** True once a persisted store has loaded its saved state from this browser. Always false on the server. */
export function useHydrated(store: { readonly persist: PersistApi }): boolean {
  return useSyncExternalStore(
    (onChange) => store.persist.onFinishHydration(onChange),
    () => store.persist.hasHydrated(),
    () => false,
  );
}
