import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/**
 * The vehicle the customer chose in "Find parts that fit your 4x4". It stays selected across pages
 * until changed (flows.md, Find a part step 2; test C-01). Kept in this browser only (localStorage).
 */
export interface SelectedVehicle {
  readonly slug: string;
  readonly make: string;
  readonly model: string;
  readonly year?: number;
}

interface VehicleState {
  readonly vehicle: SelectedVehicle | null;
  readonly select: (vehicle: SelectedVehicle) => void;
  readonly clear: () => void;
}

export const useVehicleStore = create<VehicleState>()(
  persist(
    (set) => ({
      vehicle: null,
      select: (vehicle) => set({ vehicle }),
      clear: () => set({ vehicle: null }),
    }),
    {
      name: "pc4x4-vehicle",
      storage: createJSONStorage(() => localStorage),
      // Rehydrated after the first render by <StoreHydration />, so server and client HTML match.
      skipHydration: true,
    },
  ),
);

/** "2016 Prado 150", or "Prado 150" without a year. */
export function vehicleLabel(vehicle: SelectedVehicle): string {
  return vehicle.year ? `${vehicle.year} ${vehicle.model}` : vehicle.model;
}
