/** @param {import("hono").Hono} app */
export function registerCatalogRoutes(app) {
  app.get("/api/catalog/franchise/meta", async (c) => {
    const { franchiseCatalogMeta } = await import("../catalog/loader.mjs");
    return c.json(await franchiseCatalogMeta());
  });

  app.get("/api/catalog/franchise/menu", async (c) => {
    const { sliceFranchiseMenu } = await import("../catalog/loader.mjs");
    const offset = Number(c.req.query("offset") ?? "0");
    const limit = Number(c.req.query("limit") ?? "50");
    const q = c.req.query("q") ?? undefined;
    return c.json(await sliceFranchiseMenu({ offset, limit, q }));
  });
}