import assert from "node:assert/strict";
import test from "node:test";
import { createOrder, resetSeedData } from "../../apps/api/src/store.mjs";

/** タイムゾーンに依存しないローカル正午（ISO Z ではなく） */
function localNoonDesiredTime() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}T12:00:00`;
}

test("BR-2: delivery below minimum is rejected", () => {
  resetSeedData();
  const result = createOrder("customer@pizza-delivery.local", {
    fulfillment: "delivery",
    paymentMethod: "card",
    postalCode: "1000001",
    address: "東京都",
    phone: "090-0000-0000",
    desiredTime: localNoonDesiredTime(),
    lines: [{ menuItemId: "drink-1", quantity: 1, toppingIds: [] }],
  });
  assert.equal(result.error, "below_minimum_order");
});

test("BR-1: delivery outside area is rejected", () => {
  resetSeedData();
  const result = createOrder("customer@pizza-delivery.local", {
    fulfillment: "delivery",
    paymentMethod: "card",
    postalCode: "9999999",
    address: "東京都",
    phone: "090-0000-0000",
    desiredTime: localNoonDesiredTime(),
    lines: [{ menuItemId: "pizza-1", size: "M", quantity: 2, toppingIds: [] }],
  });
  assert.equal(result.error, "outside_delivery_area");
});

test("pickup skips delivery area and minimum checks", () => {
  resetSeedData();
  const result = createOrder("customer@pizza-delivery.local", {
    fulfillment: "pickup",
    paymentMethod: "card",
    desiredTime: localNoonDesiredTime(),
    lines: [{ menuItemId: "drink-1", quantity: 1, toppingIds: [] }],
  });
  assert.equal(result.error, undefined);
  assert.equal(result.order?.fulfillment, "pickup");
});