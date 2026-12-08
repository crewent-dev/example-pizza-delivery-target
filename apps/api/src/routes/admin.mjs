import { z } from "zod";
import { requireSessionRoles } from "../auth.mjs";
import {
  adminCreateMenuItem,
  adminListMenu,
  adminPatchMenu,
  adminPatchStore,
} from "../store.mjs";

/** @param {import("hono").Hono} app */
export function registerAdminRoutes(app) {
  app.get("/api/admin/menu", (c) => {
    const auth = requireSessionRoles(c, ["admin"]);
    if (auth.response) return auth.response;
    return c.json({ items: adminListMenu() });
  });

  app.post("/api/admin/menu", async (c) => {
    const auth = requireSessionRoles(c, ["admin"]);
    if (auth.response) return auth.response;
    const body = z
      .object({
        name: z.string(),
        category: z.enum(["pizza", "side", "drink"]),
        prices: z.record(z.number()).optional(),
        price: z.number().optional(),
      })
      .parse(await c.req.json());
    return c.json(adminCreateMenuItem(body), 201);
  });

  app.patch("/api/admin/menu/:id", async (c) => {
    const auth = requireSessionRoles(c, ["admin"]);
    if (auth.response) return auth.response;
    const body = z
      .object({
        availability: z.literal("retired").optional(),
        prices: z.record(z.number()).optional(),
        price: z.number().optional(),
      })
      .parse(await c.req.json());
    const result = adminPatchMenu(c.req.param("id"), body);
    if (result.error) return c.json({ error: result.error }, 404);
    return c.json({ item: result.item });
  });

  app.patch("/api/admin/store", async (c) => {
    const auth = requireSessionRoles(c, ["admin"]);
    if (auth.response) return auth.response;
    const body = z
      .object({
        minimumOrder: z.number().optional(),
        openHour: z.number().optional(),
        closeHour: z.number().optional(),
      })
      .parse(await c.req.json());
    return c.json(adminPatchStore(body));
  });
}