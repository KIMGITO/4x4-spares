/** What the vehicle finder needs about each vehicle; built on the server, used in the browser. */
export interface VehicleOption {
  readonly slug: string;
  readonly make: string;
  readonly model: string;
  readonly yearFrom: number;
  readonly yearTo: number;
  readonly chassisCodes: readonly string[];
}

/** Uppercase letters and digits only: "grj150-0012345" -> "GRJ1500012345". */
function normaliseChassis(value: string): string {
  // Drops everything except A-Z and 0-9 after uppercasing: "GRJ150-001" -> "GRJ150001"; "GRJ150" is unchanged.
  // https://regex101.com/?regex=%5B%5EA-Z0-9%5D&testString=GRJ150-0012345
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

/**
 * The vehicle whose chassis code starts the typed chassis number ("GRJ150-0012345" -> Prado 150).
 * The longest matching code wins, so "GRJ150" beats a shorter "GRJ15".
 */
export function findVehicleByChassis<T extends Pick<VehicleOption, "chassisCodes">>(vehicles: readonly T[], chassis: string): T | undefined {
  const typed = normaliseChassis(chassis);
  if (!typed) return undefined;
  const matches = vehicles.flatMap((vehicle) =>
    vehicle.chassisCodes
      .map(normaliseChassis)
      .filter((code) => code && typed.startsWith(code))
      .map((code) => ({ vehicle, length: code.length })),
  );
  return matches.sort((a, b) => b.length - a.length)[0]?.vehicle;
}

/** Years a vehicle was made, newest first, for the Year dropdown. */
export function vehicleYears(vehicle: Pick<VehicleOption, "yearFrom" | "yearTo">): readonly number[] {
  return Array.from({ length: vehicle.yearTo - vehicle.yearFrom + 1 }, (_, index) => vehicle.yearTo - index);
}
