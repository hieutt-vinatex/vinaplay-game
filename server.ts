import { createApp } from "./server/app";
import { env } from "./server/config/env";
import { closeDb } from "./server/db";

/**
 * Thin bootstrap: build the app, listen, and shut down cleanly.
 * All routing/config/DB/Gemini logic lives under server/.
 */
async function startServer() {
  const app = await createApp();

  const server = app.listen(env.PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${env.PORT}`);
  });

  const shutdown = async (signal: string) => {
    console.log(`Received ${signal}, shutting down...`);
    server.close(async () => {
      await closeDb();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

startServer();
