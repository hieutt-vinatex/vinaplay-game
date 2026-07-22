import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { env, isDbConfigured } from "../config/env";
import * as schema from "./schema";

const { Pool } = pg;

/**
 * Lazily-initialized Postgres pool + Drizzle instance.
 * When DATABASE_URL is not set the DB is simply disabled (getDb() → null),
 * so the app still boots and serves Gemini/health without a database — mirroring
 * the original graceful Gemini gating.
 */
let pool: pg.Pool | null = null;
let dbInstance: ReturnType<typeof drizzle<typeof schema>> | null = null;

function getPool(): pg.Pool | null {
  if (!isDbConfigured) return null;
  if (!pool) {
    pool = new Pool({ connectionString: env.DATABASE_URL });
  }
  return pool;
}

export function getDb() {
  if (!isDbConfigured) return null;
  if (!dbInstance) {
    const p = getPool();
    if (!p) return null;
    dbInstance = drizzle(p, { schema });
  }
  return dbInstance;
}

/** Lightweight connectivity probe for the health check. Never throws. */
export async function pingDb(): Promise<boolean> {
  const p = getPool();
  if (!p) return false;
  try {
    await p.query("SELECT 1");
    return true;
  } catch {
    return false;
  }
}

export async function closeDb(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
    dbInstance = null;
  }
}
