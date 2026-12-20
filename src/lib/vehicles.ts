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

/** How many makes page copy names before "and more" (keeps meta descriptions under 155 characters). */
export const MAKES_IN_COPY = 4;

/** Each make once, in vehicle sort order: [Toyota, Toyota, Lexus] -> [Toyota, Lexus]. The admin's sort order decides which come first. */
export function vehicleMakes(vehicles: readonly Pick<VehicleOption, "make">[]): readonly string[] {
  return [...new Set(vehicles.map((vehicle) => vehicle.make))];
}

/** Makes for page copy: "Toyota, Lexus and Nissan", or "Toyota, Lexus, Nissan, Mitsubishi and more" past the limit. */
export function makesPhrase(makes: readonly string[], max: number = MAKES_IN_COPY): string {
  if (makes.length === 0) return "all major makes";
  if (makes.length > max) return `${makes.slice(0, max).join(", ")} and more`;
  if (makes.length === 1) return makes[0] ?? "";
  return `${makes.slice(0, -1).join(", ")} and ${makes.at(-1) ?? ""}`;
}
