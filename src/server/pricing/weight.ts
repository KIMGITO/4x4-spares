/** Weight and box size of one unit as stored on the product. Any missing value means "no weight". */
export interface Parcel {
  readonly weightGrams: number | null;
  readonly lengthMm: number | null;
  readonly widthMm: number | null;
  readonly heightMm: number | null;
}

/** Box volume in cubic millimetres, or null without a full box size. */
export function volumeMm3(parcel: Parcel): number | null {
  const { lengthMm, widthMm, heightMm } = parcel;
  if (!lengthMm || !widthMm || !heightMm) return null;
  return lengthMm * widthMm * heightMm;
}

/**
 * Volumetric weight in grams = L x W x H (cm) / divisor, in kg.
 * In millimetres: (mm³ / 1000) / divisor kg = mm³ / divisor grams.
 */
export function volumetricGrams(parcel: Parcel, divisor: number): number | null {
  const volume = volumeMm3(parcel);
  return volume === null ? null : Math.ceil(volume / divisor);
}

/**
 * Chargeable weight = the greater of actual and volumetric weight (flows.md, How the total is calculated).
 * Null when weight or box size is missing: such an item becomes quote required.
 */
export function chargeableGrams(parcel: Parcel, divisor: number): number | null {
  const volumetric = volumetricGrams(parcel, divisor);
  if (!parcel.weightGrams || volumetric === null) return null;
  return Math.max(parcel.weightGrams, volumetric);
}
