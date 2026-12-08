import { customerEmailForOrdersList, requireCustomer } from "../auth.mjs";
import { respondCancelOrder, respondCustomerOrder } from "../http/map-order-result.mjs";
import {
  createOrderSchema,
  httpStatusForCreateOrderError,
} from "../schemas/orders.mjs";
import {
  cancelOrder,
  createOrder,
  getOrderForCustomer,
  listOrdersForCustomer,
} from "../store.mjs";

/** @param {import("hono").Hono} app */
export function registerOrderRoutes(app) {
  app.post("/api/orders", async (c) => {
    const auth = requireCustomer(c);
    if (auth.response) return auth.response;
    const body = createOrderSchema.parse(await c.req.json());
    const result = createOrder(auth.email, body);
    if (result.error) {
      return c.json({ error: result.error }, httpStatusForCreateOrderError(result.error));
    }
    return c.json({ order: result.order }, 201);
  });

  app.get("/api/orders", (c) => {
    const auth = customerEmailForOrdersList(c);
    if (auth.response) return auth.response;
    return c.json({ orders: listOrdersForCustomer(auth.email) });
  });

  app.get("/api/orders/:id", (c) => {
    const auth = requireCustomer(c);
    if (auth.response) return auth.response;
    return respondCustomerOrder(c, getOrderForCustomer(c.req.param("id"), auth.email));
  });

  app.post("/api/orders/:id/cancel", (c) => {
    const auth = requireCustomer(c);
    if (auth.response) return auth.response;
    return respondCancelOrder(c, cancelOrder(c.req.param("id"), auth.email));
  });
}