import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { z } from "zod";
import { authenticateDevUser, DEV_USERS } from "./auth-dev.mjs";
import {
  clearSessionCookie,
  customerIdForRequest,
  isCustomerUiAllowed,
  isDriverUiAllowed,
  requireCustomer,
  requireDriver,
  requireSessionRoles,
  sessionCookie,
} from "./auth.mjs";
import {
  adminCreateMenuItem,
  adminListMenu,
  adminPatchMenu,
  adminPatchStore,
  assignDriver,
  cancelOrder,
  completeDelivery,
  createOrder,
  getOrderForCustomer,
  getStoreSettings,
  listDeliveriesForDriver,
  listOrdersForCustomer,
  patchMenuAvailability,
  shopListOrders,
  shopTransition,
  listPublicMenu,
  listPublicMenuPaged,
} from "./store.mjs";
import { franchiseCatalogMeta, sliceFranchiseMenu } from "./catalog/loader.mjs";

const UNPROCESSABLE = new Set([
  "outside_hours",
  "outside_delivery_area",
  "below_minimum_order",
]);

function statusForCreateOrderError(error) {
  if (UNPROCESSABLE.has(error)) return 422;
  return 400;
}

const signInSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

const createOrderSchema = z.object({
  fulfillment: z.enum(["delivery", "pickup"]),
  paymentMethod: z.enum(["cash_on_delivery", "card"]),
  postalCode: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  desiredTime: z.union([z.literal("asap"), z.string()]).optional(),
  lines: z.array(
    z.object({
      menuItemId: z.string(),
      size: z.enum(["S", "M", "L"]).optional(),
      quantity: z.number().int().positive(),
      toppingIds: z.array(z.string()).optional(),
    }),
  ),
});

const app = new Hono();

app.get("/api/session", (c) => {
  const user = getSessionUser(c);
  if (!user) return c.json({ user: null });
  return c.json({ user: { role: user.role, email: user.email, roleLabel: user.roleLabel } });
});

app.post("/api/sign-in", async (c) => {
  const body = signInSchema.parse(await c.req.json());
  const account = authenticateDevUser(body.email, body.password);
  if (!account) return c.json({ error: "invalid_credentials" }, 401);
  return c.json(
    { user: { role: account.role, email: account.email, roleLabel: account.roleLabel } },
    200,
    { "Set-Cookie": sessionCookie(account.session) },
  );
});

app.post("/api/sign-out", (c) => c.json({ ok: true }, 200, { "Set-Cookie": clearSessionCookie }));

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

app.get("/api/catalog/franchise/meta", (c) => c.json(franchiseCatalogMeta()));

app.get("/api/catalog/franchise/menu", (c) => {
  const offset = Number(c.req.query("offset") ?? "0");
  const limit = Number(c.req.query("limit") ?? "50");
  const q = c.req.query("q") ?? undefined;
  return c.json(sliceFranchiseMenu({ offset, limit, q }));
});
app.get("/api/store", (c) => c.json(getStoreSettings()));

app.post("/api/orders", async (c) => {
  const auth = requireCustomer(c);
  if (auth.response) return auth.response;
  const body = createOrderSchema.parse(await c.req.json());
  const result = createOrder(auth.email, body);
  if (result.error) {
    return c.json({ error: result.error }, statusForCreateOrderError(result.error));
  }
  return c.json({ order: result.order }, 201);
});

app.get("/api/orders", (c) => {
  const customerId = customerIdForRequest(c);
  if (!customerId) {
    return c.json({ error: "forbidden" }, 403);
  }
  return c.json({ orders: listOrdersForCustomer(customerId) });
});

app.get("/api/orders/:id", (c) => {
  const auth = requireCustomer(c);
  if (auth.response) return auth.response;
  const result = getOrderForCustomer(c.req.param("id"), auth.email);
  if (result.error === "not_found") return c.json({ error: "not_found" }, 404);
  if (result.error === "forbidden") return c.json({ error: "forbidden" }, 403);
  return c.json({ order: result.order });
});

app.post("/api/orders/:id/cancel", (c) => {
  const auth = requireCustomer(c);
  if (auth.response) return auth.response;
  const result = cancelOrder(c.req.param("id"), auth.email);
  if (result.error === "not_found") return c.json({ error: result.error }, 404);
  if (result.error === "forbidden") return c.json({ error: result.error }, 403);
  if (result.error === "not_cancellable") return c.json({ error: result.error }, 409);
  return c.json({ order: result.order });
});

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
  const body = z.object({ availability: z.enum(["on_sale", "sold_out"]) }).parse(await c.req.json());
  const result = patchMenuAvailability(c.req.param("id"), body.availability);
  if (result.error) return c.json({ error: result.error }, 404);
  return c.json({ item: result.item });
});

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

app.get("/orders", (c) => {
  if (!isCustomerUiAllowed(c.req.header("cookie"))) {
    return c.redirect("/sign-in");
  }
  return c.html("<h1>注文一覧</h1><p>顧客向け UI</p>");
});
app.get("/driver/deliveries", (c) => {
  if (!isDriverUiAllowed(c.req.header("cookie"))) {
    return c.redirect("/sign-in");
  }
  return c.html("<h1>配達一覧</h1>");
});
app.get("/sign-in", (c) => {
  const rows = DEV_USERS.map((u) => `<li>${u.roleLabel}: ${u.email}</li>`).join("");
  return c.html(`<h1>サインイン</h1><ul>${rows}</ul><p>パスワードは seed 実行結果を参照</p>`);
});

const port = Number(process.env.PIZZA_DELIVERY_PORT ?? process.env.PORT ?? "25392");
serve({ fetch: app.fetch, port, hostname: "127.0.0.1" }, () => {
  process.send?.({ port, type: "crewent-pizza-delivery-listening" });
});