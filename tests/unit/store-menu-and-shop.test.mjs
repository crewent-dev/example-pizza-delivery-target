import assert from "node:assert/strict";
import test from "node:test";
import {
  assignDriver,
  createOrder,
  listPublicMenuPaged,
  patchMenuAvailability,
  resetSeedData,
  shopTransition,
} from "../../apps/api/src/store.mjs";
import { localNoonDesiredTime } from "../helpers/fixtures.mjs";

test("listPublicMenuPaged excludes retired and supports search", () => {
  resetSeedData();
  const paged = listPublicMenuPaged({ offset: 0, limit: 5, q: "マルゲ" });
  assert.ok(paged.items.length >= 1);
  assert.ok(paged.items.every((m) => m.availability !== "retired"));
  assert.ok(paged.items[0].name.includes("マルゲリータ"));
});

test("BR-4: sold_out menu blocked on createOrder", () => {
  resetSeedData();
  const result = createOrder("customer@pizza-delivery.local", {
    fulfillment: "pickup",
    paymentMethod: "card",
    desiredTime: localNoonDesiredTime(),
    lines: [{ menuItemId: "side-2", quantity: 1, toppingIds: [] }],
  });
  assert.equal(result.error, "menu_unavailable");
});

test("shop can move received order to accepted", () => {
  resetSeedData();
  const result = shopTransition("ord-1", "accepted");
  assert.equal(result.order?.status, "accepted");
});

test("assignDriver rejects pickup fulfillment", () => {
  resetSeedData();
  const pickup = createOrder("customer@pizza-delivery.local", {
    fulfillment: "pickup",
    paymentMethod: "card",
    desiredTime: localNoonDesiredTime(),
    lines: [{ menuItemId: "pizza-1", size: "M", quantity: 2, toppingIds: [] }],
  });
  assert.ok(pickup.order);
  let orderId = pickup.order.id;
  orderId = shopTransition(orderId, "accepted").order.id;
  orderId = shopTransition(orderId, "baking").order.id;
  orderId = shopTransition(orderId, "ready").order.id;
  const assign = assignDriver(orderId, "driver@pizza-delivery.local");
  assert.equal(assign.error, "not_delivery");
});

test("shop can mark menu sold_out then back on_sale", () => {
  resetSeedData();
  const patched = patchMenuAvailability("side-1", "sold_out");
  assert.equal(patched.item?.availability, "sold_out");
  const restored = patchMenuAvailability("side-1", "on_sale");
  assert.equal(restored.item?.availability, "on_sale");
});