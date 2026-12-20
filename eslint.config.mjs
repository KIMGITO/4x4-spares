import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/**
 * The ts-patterns checks run in the Claude Code typescript-patterns-enforcer hook, not in ESLint.
 * Its disable comments (e.g. "eslint-disable ts-patterns/no-magic-numbers -- reason") must still
 * be valid for ESLint, so the rule names are registered here as no-ops.
 */
const TS_PATTERN_RULES = [
  "no-magic-numbers",
  "no-explicit-any",
  "ban-ts-comment",
  "prefer-await-to-then",
  "no-switch-statement",
  "no-param-reassign",
  "no-loop-statements",
  "no-nested-ternary",
  "require-regex-example",
  "no-narrative-comment",
];
const tsPatterns = {
  rules: Object.fromEntries(TS_PATTERN_RULES.map((name) => [name, { meta: { schema: false }, create: () => ({}) }])),
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // The no-op rules never report, so their (required) disable comments would always look unused.
  { plugins: { "ts-patterns": tsPatterns }, linterOptions: { reportUnusedDisableDirectives: "off" } },
  {
    rules: {
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
    },
  },
  globalIgnores([".next/**", ".open-next/**", ".wrangler/**", "cloudflare-env.d.ts", "playwright-report/**", "test-results/**", "out/**", "build/**", "next-env.d.ts", "src/generated/**", "design/**"]),
]);

export default eslintConfig;
