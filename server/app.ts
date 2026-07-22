import express from "express";
import path from "path";
import { env, isGeminiConfigured, isDbConfigured } from "./config/env";
import { pingDb } from "./db";
import geminiRouter from "./gemini/gemini.routes";
import { errorHandler } from "./middleware/errorHandler";

/**
 * Builds the Express app: JSON parsing, API routes, environment-appropriate
 * static/dev serving, and the terminal error handler.
 *
 * Serving mode by NODE_ENV:
 *   - development → Vite middleware (SPA, same-origin)
 *   - production  → static dist/ + SPA fallback
 *   - test        → API only (no Vite/static), so tests import cheaply
 */
export async function createApp(): Promise<express.Express> {
  const app = express();

  // Bound body size to limit oversized-payload abuse.
  app.use(express.json({ limit: "1mb" }));

  // Health check — additive fields only; original { status, geminiConfigured } preserved.
  app.get("/api/health", async (_req, res) => {
    const dbOk = isDbConfigured ? await pingDb() : false;
    res.json({
      status: "ok",
      geminiConfigured: isGeminiConfigured,
      dbConfigured: isDbConfigured,
      dbConnected: dbOk,
    });
  });

  // Gemini routes (contract unchanged), mounted at /api/gemini.
  app.use("/api/gemini", geminiRouter);

  if (env.NODE_ENV === "development") {
    // Vite as middleware (dev). Dynamic import so production never requires vite.
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else if (env.NODE_ENV === "production") {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Terminal error handler — must be last.
  app.use(errorHandler);

  return app;
}
