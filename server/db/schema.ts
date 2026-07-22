import {
  pgTable,
  uuid,
  text,
  integer,
  bigint,
  timestamp,
} from "drizzle-orm/pg-core";

/**
 * Phase 1 foundation schema: identity + progression source-of-truth tables.
 * Auth logic (Phase 2) and gameplay/leaderboard tables (Phase 3+) build on these.
 * All timestamps are UTC (timestamptz). See plan §10.
 */

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  // Login identity — distinct from the public `nickname` in user_profiles.
  username: text("username").notNull().unique(),
  // Optional at MVP (see approved decision); public profile never exposes it.
  email: text("email").unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  // Soft-delete: hidden from leaderboard, retained per deletion policy.
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
});

export const userProfiles = pgTable("user_profiles", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  // Display name; NOT unique (unlike username). Seeded from the FE nickname on register.
  nickname: text("nickname").notNull(),
  avatarInitials: text("avatar_initials"),
  title: text("title"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const userEconomy = pgTable("user_economy", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  xp: integer("xp").notNull().default(0),
  // Stored (denormalized) but always re-derivable from total XP for reconciliation.
  level: integer("level").notNull().default(1),
  coins: bigint("coins", { mode: "number" }).notNull().default(0),
  gems: bigint("gems", { mode: "number" }).notNull().default(0),
  trophies: bigint("trophies", { mode: "number" }).notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  // Only the hash of the opaque cookie token is stored, never the raw token.
  tokenHash: text("token_hash").notNull().unique(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  lastUsedAt: timestamp("last_used_at", { withTimezone: true }).notNull().defaultNow(),
  userAgent: text("user_agent"),
  // Set on logout / password change to revoke the session.
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
});
