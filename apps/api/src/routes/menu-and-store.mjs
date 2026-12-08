import {
  getStoreSettings,
  listPublicMenu,
  listPublicMenuPaged,
  listPublicToppings,
} from "../store.mjs";

/** @param {import("hono").Hono} app */
export function registerMenuAndStoreRoutes(app) {
  app.get("/api/menu", (c) => {
    const offset = c.req.query("offset");
    const limit = c.req.query("limit");
    const q = c.req.query("q");
    if (offset !== undefined || limit !== undefined || q) {
      return c.json(
        listPublicMenuPaged({
          offset: offset ? Number(offset) : undefined,
          limit: limit ? Number(limit) : undefined,
          q: q ?? undefined,
        }),
      );
    }
    return c.json({ items: listPublicMenu() });
  });

  app.get("/api/store", (c) => c.json(getStoreSettings()));

  app.get("/api/toppings", (c) => c.json({ toppings: listPublicToppings() }));
}