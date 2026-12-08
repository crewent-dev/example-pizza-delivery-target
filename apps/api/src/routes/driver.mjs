import { z } from "zod";
import { requireDriver } from "../auth.mjs";
import { completeDelivery, listDeliveriesForDriver } from "../store.mjs";

/** @param {import("hono").Hono} app */
export function registerDriverRoutes(app) {
  app.get("/api/driver/deliveries", (c) => {
    const auth = requireDriver(c);
    if (auth.response) return auth.response;
    return c.json({ deliveries: listDeliveriesForDriver(auth.email) });
  });

  app.post("/api/driver/deliveries/:orderId/complete", async (c) => {
    const auth = requireDriver(c);
    if (auth.response) return auth.response;
    const body = z.object({ receivedAmount: z.number().optional() }).parse(await c.req.json());
    const result = completeDelivery(c.req.param("orderId"), auth.email, body.receivedAmount);
    if (result.error === "cod_mismatch") return c.json({ error: result.error }, 422);
    if (result.error) return c.json({ error: result.error }, 403);
    return c.json({ order: result.order });
  });
}