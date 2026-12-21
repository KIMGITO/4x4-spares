import "server-only";
import { type ActionResult, fail, firstFieldErrors } from "@/lib/action-result";
import type { CountryCode } from "@/lib/countries";
import { partRequestSchema, type PartRequestValues, photoProblem } from "@/lib/schemas/part-request";
import { LIMITS, requestIp, takeRateLimit } from "@/server/auth/limits";
import { getDb } from "@/server/db";
import { getStoreSettings } from "@/server/store-settings";
import { type PhotoType, photoType, SIGNATURE_BYTES } from "./photo-type";
import { deletePhotos, storePhoto } from "./photos";
import { passedTurnstile } from "./turnstile";

/** Saves a request from the form on screen 5 and tells the store by email until the Messages inbox exists (Phase 5). */
export async function createPartRequest(country: CountryCode, form: FormData): Promise<ActionResult> {
  const ip = await requestIp();
  if (!(await takeRateLimit(`part-request:ip:${ip}`, LIMITS.partRequestsPerIp))) return fail("You have sent several requests already. Wait an hour, or ask us on WhatsApp.");
  const files = form.getAll("photos").filter((entry): entry is File => entry instanceof File && entry.size > 0);
  const fields = Object.fromEntries([...form.entries()].filter(([, value]) => typeof value === "string"));
  const parsed = partRequestSchema.safeParse(fields);
  if (!parsed.success) return fail("Check the highlighted fields.", firstFieldErrors(parsed.error.flatten().fieldErrors));
  const problem = photoProblem(files);
  if (problem) return fail(problem);
  if (!(await passedTurnstile(String(form.get("turnstile") ?? ""), ip))) return fail("We could not check that you are not a robot. Reload the page and try again.");
  const types = await Promise.all(files.map(readType));
  const wrong = files.find((_file, index) => types[index] === null);
  if (wrong) return fail(`${wrong.name} is not a photo we can open. Use JPEG, PNG, WebP or HEIC.`);
  const keys: string[] = [];
  try {
    // One at a time: five 8 MB photos opened together would not fit in a Worker's memory.
    for (const [index, file] of files.entries()) {
      const type = types[index];
      if (type) keys.push(await storePhoto(file, type));
    }
    await save(country, parsed.data, keys);
  } catch (error) {
    console.error("Part request was not saved", error);
    await deletePhotos(keys);
    return fail(files.length > 0 ? "We could not save your photos. Try again, or send the request without them." : "Your request was not saved. Try again.");
  }
  return { ok: true };
}

/** Only the first bytes are read here; the photo itself is streamed to storage. */
async function readType(file: File): Promise<PhotoType | null> {
  return photoType(new Uint8Array(await file.slice(0, SIGNATURE_BYTES).arrayBuffer()));
}

async function save(country: CountryCode, values: PartRequestValues, keys: readonly string[]): Promise<void> {
  const { phone, year, ...rest } = values;
  const { email } = await getStoreSettings(country);
  const optional = { chassis: rest.chassis || null, engine: rest.engine || null, partNumber: rest.partNumber || null, notes: rest.notes || null };
  await getDb().$transaction([
    getDb().partRequest.create({
      data: { countryCode: country, ...rest, ...optional, year: Number(year), phoneNumber: phone, photos: { create: keys.map((key, sortOrder) => ({ key, sortOrder })) } },
    }),
    getDb().notification.create({ data: { channel: "email", recipient: email, subject: `Part request: ${rest.partName}, ${rest.make} ${rest.model} ${year}`, text: summary(values, keys.length) } }),
  ]);
}

function summary(values: PartRequestValues, photoCount: number): string {
  const rows: readonly (readonly [string, string | undefined])[] = [
    ["Vehicle", `${values.make} ${values.model} ${values.year}`],
    ["Chassis / VIN", values.chassis],
    ["Engine", values.engine],
    ["Part", values.partName],
    ["Part number", values.partNumber],
    ["Notes", values.notes],
    ["Photos", photoCount > 0 ? String(photoCount) : undefined],
    ["Customer", values.contactName],
    ["WhatsApp number", values.phone],
    ["Town", values.town],
  ];
  return rows.flatMap(([label, value]) => (value ? [`${label}: ${value}`] : [])).join("\n");
}

/** Requests are not tied to an account, so a deleted customer's are found by their confirmed phone number. */
export async function deletePartRequestsBy(phoneNumber: string): Promise<void> {
  const db = getDb();
  const photos = await db.partRequestPhoto.findMany({ where: { request: { phoneNumber } }, select: { key: true } });
  await db.partRequest.deleteMany({ where: { phoneNumber } });
  await deletePhotos(photos.map(({ key }) => key));
}
