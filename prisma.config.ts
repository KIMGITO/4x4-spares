import { defineConfig, env } from "prisma/config";

// Prisma 7 does not read .env itself. Local development loads it here; CI and Cloudflare set real env vars.
try {
  process.loadEnvFile(".env");
} catch {
  // No .env file: variables come from the environment.
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
