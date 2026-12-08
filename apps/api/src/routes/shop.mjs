import { z } from "zod";
import { requireSessionRoles } from "../auth.mjs";
import {
  assignDriver,
  patchMenuAvailability,
  shopListOrders,
  shopTransition,
} from "../store.mjs";

/** @param {import("hono").Hono} app */
export function registerShopRoutes(app) {
  app.get("/api/shop/orders", (c) => {
    const auth = requireSessionRoles(c, ["shop"]);
    if (auth.response) return auth.response;
    const status = c.req.query("status");
    return c.json({ orders: shopListOrders(status || undefined) });
  });

  app.post("/api/shop/orders/:id/transition", async (c) => {
    const auth = requireSessionRoles(c, ["shop"]);
    if (auth.response) return auth.response;
    const body = z.object({ to: z.string() }).parse(await c.req.json());
    const result = shopTransition(c.req.param("id"), body.to);
    if (result.error) return c.json({ error: result.error }, 409);
    return c.json({ order: result.order });
  });

  app.post("/api/shop/orders/:id/assign", async (c) => {
    const auth = requireSessionRoles(c, ["shop"]);
    if (auth.response) return auth.response;
    const body = z.object({ driverEmail: z.email() }).parse(await c.req.json());
    const result = assignDriver(c.req.param("id"), body.driverEmail);
    if (result.error) return c.json({ error: result.error }, 409);
    return c.json({ order: result.order });
  });

  app.patch("/api/shop/menu/:id/availability", async (c) => {
    const auth = requireSessionRoles(c, ["shop"]);
    if (auth.response) return auth.response;
    const body = z
      .object({ availability: z.enum(["on_sale", "sold_out"]) })
      .parse(await c.req.json());
    const result = patchMenuAvailability(c.req.param("id"), body.availability);
    if (result.error) return c.json({ error: result.error }, 404);
    return c.json({ item: result.item });
  });
}