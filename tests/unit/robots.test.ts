import { afterEach, describe, expect, it, vi } from "vitest";
import robots from "@/app/robots";

/** D-43: the site is hidden from search engines until ALLOW_INDEXING=true at launch. */
describe("robots.txt pre-launch switch", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("blocks everything before launch", () => {
    vi.stubEnv("ALLOW_INDEXING", "");
    expect(robots()).toEqual({ rules: { userAgent: "*", disallow: "/" } });
  });

  it("allows the public site and blocks private paths after launch", () => {
    vi.stubEnv("ALLOW_INDEXING", "true");
    const result = robots();
    const rules = Array.isArray(result.rules) ? result.rules[0] : result.rules;
    expect(rules?.allow).toBe("/");
    expect(rules?.disallow).toEqual(expect.arrayContaining(["/admin", "/ke/checkout"]));
  });
});
