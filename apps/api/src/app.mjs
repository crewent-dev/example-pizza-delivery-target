import { Hono } from "hono";
import { registerAdminRoutes } from "./routes/admin.mjs";
import { registerAuthRoutes } from "./routes/auth.mjs";
import { registerCatalogRoutes } from "./routes/catalog.mjs";
import { registerDriverRoutes } from "./routes/driver.mjs";
import { registerHealthRoutes } from "./routes/health.mjs";
import { registerHtmlProbeRoutes } from "./routes/html-probe.mjs";
import { registerMenuAndStoreRoutes } from "./routes/menu-and-store.mjs";
import { registerOrderRoutes } from "./routes/orders.mjs";
import { registerShopRoutes } from "./routes/shop.mjs";

export function createApp() {
  const app = new Hono();
  registerHealthRoutes(app);
  registerAuthRoutes(app);
  registerMenuAndStoreRoutes(app);
  registerCatalogRoutes(app);
  registerOrderRoutes(app);
  registerShopRoutes(app);
  registerDriverRoutes(app);
  registerAdminRoutes(app);
  registerHtmlProbeRoutes(app);
  return app;
}