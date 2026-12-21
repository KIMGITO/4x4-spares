import { z } from "zod";
import { kenyanPhone } from "./account";

const MAX_SHORT = 80;
const MAX_NOTES = 1000;
const MAX_CHASSIS = 30;
const OLDEST_YEAR = 1960;

/** Photos of the old part or the logbook. Checked in the browser first and again on the server. */
export const MAX_PHOTOS = 5;
export const MAX_PHOTO_MB = 8;
const BYTES_PER_MB = 1_048_576;
export const MAX_PHOTO_BYTES = MAX_PHOTO_MB * BYTES_PER_MB;
export const PHOTO_TYPES = "image/jpeg,image/png,image/webp,image/heic,image/heif";

const required = (message: string) => z.string().trim().min(1, message).max(MAX_SHORT);
const optional = (max: number) => z.string().trim().max(max).optional();

/** Request a part (screen 5), shared by the form and the server. */
export const partRequestSchema = z.object({
  make: required("Enter the make, like Toyota"),
  model: required("Enter the model, like Land Cruiser Prado"),
  year: z
    .string()
    .trim()
    // Four digits: "2016" matches; "16" and "20166" do not. https://regex101.com/?regex=%5E%5Cd%7B4%7D%24&testString=2016
    .regex(/^\d{4}$/, "Enter the year, like 2016")
    .refine((year) => Number(year) >= OLDEST_YEAR && Number(year) <= new Date().getFullYear() + 1, "Check the year"),
  chassis: optional(MAX_CHASSIS),
  engine: optional(MAX_SHORT),
  partName: required("Enter the part you need"),
  partNumber: optional(MAX_SHORT),
  notes: optional(MAX_NOTES),
  contactName: required("Enter your name"),
  phone: kenyanPhone,
  town: required("Choose your town"),
});
export type PartRequestInput = z.input<typeof partRequestSchema>;
export type PartRequestValues = z.output<typeof partRequestSchema>;

interface PhotoFile {
  readonly name: string;
  readonly size: number;
}

/** Problem with the chosen photos, or null. */
export function photoProblem(files: readonly PhotoFile[]): string | null {
  if (files.length > MAX_PHOTOS) return `Add up to ${MAX_PHOTOS} photos.`;
  const tooBig = files.find(({ size }) => size > MAX_PHOTO_BYTES);
  return tooBig ? `${tooBig.name} is larger than ${MAX_PHOTO_MB} MB.` : null;
}
