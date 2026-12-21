export const FAKE_PAYSTACK_PORT = 4010;
export const FAKE_PAYSTACK_URL = `http://localhost:${FAKE_PAYSTACK_PORT}`;
/** Signs the webhooks the tests send; not a real key. */
export const FAKE_PAYSTACK_SECRET = "sk_test_browser_tests_only";
/** Lets the tests run the scheduled job. */
export const TEST_CRON_SECRET = "cron-secret-for-browser-tests-only";
