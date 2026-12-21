export type PhotoType = "image/jpeg" | "image/png" | "image/webp" | "image/heic";

/* eslint-disable ts-patterns/no-magic-numbers -- file signatures and their positions are data */
const JPEG = [0xff, 0xd8, 0xff];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const HEIC_BRANDS: ReadonlySet<string> = new Set(["heic", "heix", "hevc", "heim", "heis", "mif1", "msf1"]);
const ascii = (bytes: Uint8Array, from: number, to: number): string => String.fromCharCode(...bytes.subarray(from, to));

/** What a file really is, from its first bytes. The name and type sent by the browser are never trusted. */
export function photoType(bytes: Uint8Array): PhotoType | null {
  if (JPEG.every((byte, index) => bytes[index] === byte)) return "image/jpeg";
  if (PNG.every((byte, index) => bytes[index] === byte)) return "image/png";
  if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 12) === "WEBP") return "image/webp";
  if (ascii(bytes, 4, 8) === "ftyp" && HEIC_BRANDS.has(ascii(bytes, 8, 12))) return "image/heic";
  return null;
}

/** Longest signature above. */
export const SIGNATURE_BYTES = 12;
/* eslint-enable ts-patterns/no-magic-numbers */
