import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { COUNTRIES, type CountryCode } from "@/lib/countries";
import { createDb } from "../db";
import type { DutyRule, PricingRules } from "./rules";

/** Revalidated with updateTag(SHIPPING_SETTINGS_TAG) when an admin saves Shipping settings. */
export const SHIPPING_SETTINGS_TAG = "shipping-settings";

export class ShippingSettingsMissingError extends Error {
  constructor(country: CountryCode) {
    super(`No shipping settings for country "${country}". Run the seed (pnpm db:seed) or set them in Admin, Settings, Shipping.`);
    this.name = "ShippingSettingsMissingError";
  }
}

/** The admin's Shipping settings for a country, as plain data for the pricing functions. */
export async function getPricingRules(country: CountryCode): Promise<PricingRules> {
  "use cache";
  cacheLife("hours");
  cacheTag(SHIPPING_SETTINGS_TAG);
  const db = createDb();
  const [settings, methods, zones, holidays, categories] = await Promise.all([
    db.shippingSettings.findUnique({ where: { countryCode: country } }),
    db.shippingMethod.findMany({ where: { countryCode: country, active: true, NOT: { code: "nairobi_stock" } }, orderBy: { sortOrder: "asc" } }),
    db.deliveryZone.findMany({ where: { countryCode: country }, orderBy: { sortOrder: "asc" } }),
    db.holiday.findMany({ where: { countryCode: country }, select: { date: true } }),
    db.category.findMany({ select: { id: true, dutyRate: true, parent: { select: { dutyRate: true } } } }),
  ]);
  if (!settings) throw new ShippingSettingsMissingError(country);

  // A sub-category without its own rate uses its parent's.
  const dutyByCategory: Record<string, DutyRule> = Object.fromEntries(
    categories.flatMap((category) => {
      const rate = category.dutyRate ?? category.parent?.dutyRate;
      return rate && rate.countryCode === country ? [[category.id, { dutyBp: rate.dutyBp, vatBp: rate.vatBp }]] : [];
    }),
  );

  return {
    country,
    timeZone: COUNTRIES[country].timeZone,
    volumetricDivisor: settings.volumetricDivisor,
    clearingFeeMinor: settings.clearingFeeMinor,
    handlingBp: settings.handlingBp,
    noWeightMeansQuote: settings.noWeightMeansQuote,
    exchangeRate: settings.exchangeRate.toString(),
    priceLockMinutes: settings.priceLockMinutes,
    dispatchDays: { min: settings.dispatchDaysMin, max: settings.dispatchDaysMax },
    clearingDays: { min: settings.clearingDaysMin, max: settings.clearingDaysMax },
    skipSundaysHolidays: settings.skipSundaysHolidays,
    holidays: holidays.map((holiday) => holiday.date.toISOString().slice(0, "YYYY-MM-DD".length)),
    methods: methods.map((method) => ({
      code: method.code,
      name: method.name,
      description: method.description,
      rateBasis: method.rateBasis,
      rateMinor: method.rateMinor,
      minChargeMinor: method.minChargeMinor,
      transitDays: { min: method.transitDaysMin, max: method.transitDaysMax },
      weightLimitGrams: method.weightLimitGrams,
      recommended: method.recommended,
    })),
    zones: zones.map((zone) => ({
      id: zone.id,
      name: zone.name,
      towns: zone.towns,
      feeMinor: zone.feeMinor,
      days: { min: zone.daysMin, max: zone.daysMax },
      timeLabel: zone.timeLabel,
      isPickup: zone.isPickup,
      pickupPoint: zone.pickupPoint,
    })),
    dutyByCategory,
  };
}
