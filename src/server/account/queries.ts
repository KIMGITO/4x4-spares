import "server-only";
import type { CountryCode } from "@/lib/countries";
import { getCatalogue, getVehicles, type VehicleInfo } from "@/server/catalogue/queries";
import type { CatalogueItem } from "@/server/catalogue/filter";
import { getDb } from "@/server/db";
import { getPricingRules } from "@/server/pricing/load";

/**
 * My account reads. Every function takes the signed-in customer's id from requireCustomer(),
 * never from the browser, so a customer only ever sees their own rows (security check).
 */

export interface GarageEntry {
  readonly id: string;
  readonly vehicle: VehicleInfo;
  readonly year: number | null;
}

export async function getGarage(userId: string): Promise<readonly GarageEntry[]> {
  const [rows, vehicles] = await Promise.all([
    getDb().garageVehicle.findMany({ where: { userId }, orderBy: { createdAt: "asc" }, select: { id: true, year: true, vehicle: { select: { slug: true } } } }),
    getVehicles(),
  ]);
  return rows.flatMap((row) => {
    const vehicle = vehicles.find((v) => v.slug === row.vehicle.slug);
    return vehicle ? [{ id: row.id, vehicle, year: row.year }] : [];
  });
}

export async function getWishlistIds(userId: string): Promise<readonly string[]> {
  const rows = await getDb().wishlistItem.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, select: { productId: true } });
  return rows.map((row) => row.productId);
}

/** Saved products still on sale in the country, newest first. */
export async function getWishlistItems(userId: string, country: CountryCode): Promise<readonly CatalogueItem[]> {
  const [ids, parts, devices] = await Promise.all([getWishlistIds(userId), getCatalogue(country, "part"), getCatalogue(country, "device")]);
  const byId = new Map([...parts, ...devices].map((item) => [item.id, item]));
  return ids.flatMap((id) => {
    const item = byId.get(id);
    return item ? [item] : [];
  });
}

export interface SavedAddress {
  readonly id: string;
  readonly label: string;
  readonly recipientName: string;
  readonly phoneNumber: string;
  readonly town: string;
  readonly details: string;
  readonly landmark: string | null;
  readonly isDefault: boolean;
}

export async function getAddresses(userId: string, country: CountryCode): Promise<readonly SavedAddress[]> {
  return getDb().address.findMany({
    where: { userId, countryCode: country },
    orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
    select: { id: true, label: true, recipientName: true, phoneNumber: true, town: true, details: true, landmark: true, isDefault: true },
  });
}

/** Towns the store delivers to (delivery zones, not pickup points), for the address town picker. */
export async function getDeliveryTowns(country: CountryCode): Promise<readonly string[]> {
  const rules = await getPricingRules(country);
  return [...new Set(rules.zones.filter((zone) => !zone.isPickup).flatMap((zone) => zone.towns))].sort((a, b) => a.localeCompare(b));
}

export interface SignInMethods {
  readonly google: boolean;
  readonly password: boolean;
}

export async function getSignInMethods(userId: string): Promise<SignInMethods> {
  const accounts = await getDb().account.findMany({ where: { userId }, select: { providerId: true } });
  return {
    google: accounts.some((account) => account.providerId === "google"),
    password: accounts.some((account) => account.providerId === "credential"),
  };
}

export interface Device {
  readonly id: string;
  readonly token: string;
  readonly userAgent: string | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

/** Signed-in devices, most recently active first. */
export async function getDevices(userId: string): Promise<readonly Device[]> {
  return getDb().session.findMany({
    where: { userId, expiresAt: { gt: new Date() } },
    orderBy: { updatedAt: "desc" },
    select: { id: true, token: true, userAgent: true, createdAt: true, updatedAt: true },
  });
}
