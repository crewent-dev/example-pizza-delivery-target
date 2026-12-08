import { pingDb } from "../db/client.mjs";

export function registerHealthRoutes(app) {
  app.get("/api/health", (c) => {
    const db = pingDb();
    return c.json({
      ok: true,
      service: "pizza-delivery-api",
      db,
    });
  });
}