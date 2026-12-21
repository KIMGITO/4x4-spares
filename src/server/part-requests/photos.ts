import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { PhotoType } from "./photo-type";

/**
 * Private photos: the bucket has no public address, and only staff will see them (Messages, Phase 5).
 * On Cloudflare each one is re-encoded to WebP, which also drops the location and phone details
 * stored inside. In development they go to a local folder as they are.
 */
const MAX_SIDE_PX = 2000;
const WEBP_QUALITY = 80;
const LOCAL_FOLDER = ".uploads";

export class PhotoStorageMissingError extends Error {
  constructor() {
    super("The PRIVATE_UPLOADS bucket or the IMAGES binding is missing (wrangler.jsonc).");
    this.name = "PhotoStorageMissingError";
  }
}

function bindings(): { readonly IMAGES: ImagesBinding; readonly PRIVATE_UPLOADS: R2Bucket } | null {
  try {
    const { IMAGES, PRIVATE_UPLOADS } = getCloudflareContext().env;
    return IMAGES && PRIVATE_UPLOADS ? { IMAGES, PRIVATE_UPLOADS } : null;
  } catch {
    return null; // next dev and tests run outside Workers
  }
}

/** Saves one checked photo and returns its storage key. */
export async function storePhoto(photo: File, type: PhotoType): Promise<string> {
  const cloud = bindings();
  const key = `part-requests/${crypto.randomUUID()}`;
  if (cloud) {
    const encoded = await cloud.IMAGES.input(photo.stream())
      .transform({ width: MAX_SIDE_PX, height: MAX_SIDE_PX, fit: "scale-down" })
      .output({ format: "image/webp", quality: WEBP_QUALITY });
    await cloud.PRIVATE_UPLOADS.put(`${key}.webp`, await encoded.response().arrayBuffer(), { httpMetadata: { contentType: "image/webp" } });
    return `${key}.webp`;
  }
  if (process.env.NODE_ENV === "production") throw new PhotoStorageMissingError();
  const { mkdir, writeFile } = await import("node:fs/promises");
  const name = `${key}.${type.split("/")[1]}`;
  await mkdir(`${LOCAL_FOLDER}/part-requests`, { recursive: true });
  await writeFile(`${LOCAL_FOLDER}/${name}`, new Uint8Array(await photo.arrayBuffer()));
  return name;
}

export async function deletePhotos(keys: readonly string[]): Promise<void> {
  if (keys.length === 0) return;
  const cloud = bindings();
  if (cloud) return cloud.PRIVATE_UPLOADS.delete([...keys]);
  if (process.env.NODE_ENV === "production") throw new PhotoStorageMissingError();
  const { rm } = await import("node:fs/promises");
  await Promise.all(keys.map((key) => rm(`${LOCAL_FOLDER}/${key}`, { force: true })));
}
