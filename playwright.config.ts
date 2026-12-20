import { defineConfig, devices } from "@playwright/test";

/** End-to-end tests for the test-plan IDs in docs/flows.md. Uses the installed Google Chrome. */
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  // The dev server compiles each page on its first visit, which can take several seconds.
  expect: { timeout: 15_000 },
  use: { baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000", channel: "chrome" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel: "chrome" } },
    { name: "mobile", use: { ...devices["Pixel 7"], channel: "chrome" } },
  ],
  webServer: {
    command: "pnpm dev",
    url: "http://localhost:3000/ke",
    reuseExistingServer: true,
    timeout: 180_000,
    // Test the launch-mode robots rules; the pre-launch block is covered in tests/unit/robots.test.ts.
    env: { ALLOW_INDEXING: "true" },
  },
});
