import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// RLS integration tests talk to a real Supabase project (DESIGN §5).
// Locally they read .env.local; in CI the same variables come from secrets.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
  test: {
    include: ["tests/rls/**/*.test.ts"],
    environment: "node",
    // Vitest 5's on-disk module cache went stale after dependency installs (Day 2); the suite is small.
    fsModuleCache: false,
    testTimeout: 30_000,
    hookTimeout: 60_000,
    fileParallelism: false,
  },
});
