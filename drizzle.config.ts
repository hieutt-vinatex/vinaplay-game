import { defineConfig } from "drizzle-kit";

/**
 * Drizzle Kit config. `db:generate` diffs server/db/schema.ts → SQL migrations
 * (no DB connection needed). `db:migrate` applies them (requires DATABASE_URL).
 */
export default defineConfig({
  schema: "./server/db/schema.ts",
  out: "./server/db/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
});
