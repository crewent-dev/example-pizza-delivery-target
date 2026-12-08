import assert from "node:assert/strict";
import test from "node:test";
import { createApp } from "../../apps/api/src/app.mjs";
import { CUSTOMER_SESSION } from "../../apps/api/src/auth.mjs";
import { resetSeedData } from "../../apps/api/src/store.mjs";
import { localNoonDesiredTime } from "../helpers/fixtures.mjs";

test("GET /api/menu and /api/toppings are public", async () => {
  resetSeedData();
  const app = createApp();
  const menuRes = await app.request("/api/menu");
  assert.equal(menuRes.status, 200);
  const menu = await menuRes.json();
  assert.ok(menu.items.length > 0);

  const topRes = await app.request("/api/toppings");
  assert.equal(topRes.status, 200);
  const toppings = await topRes.json();
  assert.ok(toppings.toppings.length >= 4);
});

test("POST /api/orders requires customer session", async () => {
  resetSeedData();
  const app = createApp();
  const res = await app.request("/api/orders", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      fulfillment: "pickup",
      paymentMethod: "card",
      desiredTime: localNoonDesiredTime(),
      lines: [{ menuItemId: "pizza-1", size: "M", quantity: 1, toppingIds: [] }],
    }),
  });
  assert.equal(res.status, 403);
});

test("POST /api/orders creates order for signed-in customer", async () => {
  resetSeedData();
  const app = createApp();
  const res = await app.request("/api/orders", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      cookie: `session=${CUSTOMER_SESSION}`,
    },
    body: JSON.stringify({
      fulfillment: "pickup",
      paymentMethod: "card",
      desiredTime: localNoonDesiredTime(),
      lines: [{ menuItemId: "pizza-1", size: "M", quantity: 1, toppingIds: [] }],
    }),
  });
  assert.equal(res.status, 201);
  const data = await res.json();
  assert.ok(data.order?.id?.startsWith("ord-"));
});

test("GET /api/orders with walkthrough-other Bearer is denied", async () => {
  resetSeedData();
  const app = createApp();
  const res = await app.request("/api/orders", {
    headers: { authorization: "Bearer walkthrough-other" },
  });
  assert.equal(res.status, 403);
});

test("GET /api/catalog/franchise/meta returns catalog scale", async () => {
  const app = createApp();
  const res = await app.request("/api/catalog/franchise/meta");
  assert.equal(res.status, 200);
  const meta = await res.json();
  assert.ok(meta.pizzaTotal >= 5000);
  assert.equal(meta.generatedItemCount, meta.pizzaTotal);
});