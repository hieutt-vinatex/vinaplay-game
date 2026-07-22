import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import type { Express } from "express";
import { createApp } from "../app";
import { isGeminiConfigured, isDbConfigured } from "../config/env";

/**
 * Phase 1 smoke tests. Deterministic and DB/AI-independent:
 * run in NODE_ENV=test (Vitest default) so createApp mounts API routes only.
 */
let app: Express;

beforeAll(async () => {
  app = await createApp();
});

describe("GET /api/health", () => {
  it("returns ok with configuration flags", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    // Original contract fields preserved.
    expect(res.body.geminiConfigured).toBe(isGeminiConfigured);
    // Additive fields.
    expect(res.body.dbConfigured).toBe(isDbConfigured);
    expect(typeof res.body.dbConnected).toBe("boolean");
  });
});

describe("POST /api/gemini/play", () => {
  it("rejects a missing playerWord (400) when the key is configured, or 500 when not", async () => {
    const res = await request(app).post("/api/gemini/play").send({});
    // Without a key the route hard-fails first (500); with a key it validates input (400).
    expect([400, 500]).toContain(res.status);
    expect(res.body.error).toBeTypeOf("string");
  });
});
