import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { CountryCode } from "@/lib/countries";
import type { StoreSettings } from "@/lib/store-settings";
import { createDb } from "./db";

/** Revalidated with updateTag(STORE_SETTINGS_TAG) when an admin saves Settings. */
export const STORE_SETTINGS_TAG = "store-settings";

export class StoreSettingsMissingError extends Error {
  constructor(country: CountryCode) {
    super(`No store settings for country "${country}". Run the seed (pnpm db:seed) or add them in Admin, Settings.`);
    this.name = "StoreSettingsMissingError";
  }
}

export async function getStoreSettings(country: CountryCode): Promise<StoreSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag(STORE_SETTINGS_TAG);
  const row = await createDb().storeSettings.findUnique({ where: { countryCode: country } });
  if (!row) throw new StoreSettingsMissingError(country);
  return {
    storeName: row.storeName,
    location: row.location,
    topBarMessage: row.topBarMessage,
    tagline: row.tagline,
    footerBlurb: row.footerBlurb,
    phoneDisplay: row.phoneDisplay,
    whatsappNumber: row.whatsappNumber,
    email: row.email,
    replyHours: row.replyHours,
  };
}
