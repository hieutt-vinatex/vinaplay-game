import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

/**
 * Central, fail-fast environment configuration.
 * Only names declared in `.env.example` (plus process-level NODE_ENV/PORT) are read here.
 * Secrets are never logged.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  // Optional: when absent, the related feature degrades gracefully (like the original Gemini gating).
  GEMINI_API_KEY: z.string().min(1).optional(),
  DATABASE_URL: z.string().min(1).optional(),
  APP_URL: z.string().min(1).optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // Do not print values — only the offending keys/messages.
  console.error(
    "Invalid environment configuration:",
    parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
  );
  process.exit(1);
}

export const env = parsed.data;

export const isProduction = env.NODE_ENV === "production";
export const isGeminiConfigured = !!env.GEMINI_API_KEY;
export const isDbConfigured = !!env.DATABASE_URL;
