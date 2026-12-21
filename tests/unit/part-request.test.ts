// @vitest-environment node
/* eslint-disable ts-patterns/no-magic-numbers -- file bytes and sizes are test data */
import { afterEach, describe, expect, it, vi } from "vitest";
import { MAX_PHOTO_BYTES, partRequestSchema, photoProblem } from "@/lib/schemas/part-request";
import { photoType } from "@/server/part-requests/photo-type";
import { passedTurnstile, turnstileMode } from "@/server/part-requests/turnstile";

const text = (value: string): Uint8Array => new TextEncoder().encode(value);
const VALID = { make: "Toyota", model: "Prado", year: "2016", partName: "Front shocks", contactName: "Wanjiru", phone: "0712 345 678", town: "Nakuru" };

describe("photo type from the file's own bytes", () => {
  it("knows JPEG, PNG, WebP and iPhone HEIC photos", () => {
    expect(photoType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
    expect(photoType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe("image/png");
    expect(photoType(text("RIFF1234WEBPVP8 "))).toBe("image/webp");
    expect(photoType(text("\0\0\0\u0018ftypheic"))).toBe("image/heic");
  });

  it.each([["a script", "<script>alert(1)</script>"], ["an SVG", "<svg xmlns='http://www.w3.org/2000/svg'/>"], ["a PDF", "%PDF-1.7"], ["nothing", ""]])("refuses %s, whatever its name says", (_case, content) => {
    expect(photoType(text(content))).toBeNull();
  });
});

describe("photo limits", () => {
  const photo = { name: "a.jpg", size: 1000 };
  it("allows five photos of 8 MB, not six and not 9 MB", () => {
    expect(photoProblem(Array.from({ length: 5 }, () => ({ ...photo, size: MAX_PHOTO_BYTES })))).toBeNull();
    expect(photoProblem(Array.from({ length: 6 }, () => photo))).toBe("Add up to 5 photos.");
    expect(photoProblem([{ name: "big.jpg", size: 9 * 1_048_576 }])).toBe("big.jpg is larger than 8 MB.");
  });
});

describe("request fields", () => {
  it("needs the vehicle, part, name, number and town; the rest is optional", () => {
    expect(partRequestSchema.parse(VALID)).toMatchObject({ phone: "+254712345678" });
    (Object.keys(VALID) as (keyof typeof VALID)[]).forEach((field) => expect(partRequestSchema.safeParse({ ...VALID, [field]: "" }).success, field).toBe(false));
  });

  it.each(["16", "1899", "3000", "abcd"])("refuses the year %s", (year) => expect(partRequestSchema.safeParse({ ...VALID, year }).success).toBe(false));
});

describe("Turnstile", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("without keys the form works in development and is closed in production", async () => {
    vi.stubEnv("TURNSTILE_SITE_KEY", "");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    expect(turnstileMode()).toBe("off");
    vi.stubEnv("NODE_ENV", "production");
    expect(turnstileMode()).toBe("closed");
    expect(await passedTurnstile("anything", "1.1.1.1")).toBe(false);
  });

  it("with keys, only a check Cloudflare confirms is accepted", async () => {
    vi.stubEnv("TURNSTILE_SITE_KEY", "site");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ success: false })));
    expect(await passedTurnstile("bad", "1.1.1.1")).toBe(false);
    expect(await passedTurnstile(null, "1.1.1.1")).toBe(false);
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ success: true })));
    expect(await passedTurnstile("good", "1.1.1.1")).toBe(true);
  });
});
