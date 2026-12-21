import { defineConfig, devices } from "@playwright/test";
import { FAKE_PAYSTACK_PORT, FAKE_PAYSTACK_SECRET, FAKE_PAYSTACK_URL, TEST_CRON_SECRET } from "./tests/support/fake-paystack-config";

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
  webServer: [
    { command: "pnpm exec tsx tests/support/fake-paystack.ts", port: FAKE_PAYSTACK_PORT, reuseExistingServer: true },
    {
      command: "pnpm dev",
      url: "http://localhost:3000/ke",
      reuseExistingServer: true,
      timeout: 180_000,
      env: {
        // Test the launch-mode robots rules; the pre-launch block is covered in tests/unit/robots.test.ts.
        ALLOW_INDEXING: "true",
        // Payments go to the stand-in, never to Paystack.
        PAYSTACK_API_URL: FAKE_PAYSTACK_URL,
        PAYSTACK_SECRET_KEY: FAKE_PAYSTACK_SECRET,
        CRON_SECRET: TEST_CRON_SECRET,
      },
    },
  ],
});
