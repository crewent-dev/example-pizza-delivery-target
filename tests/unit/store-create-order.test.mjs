import assert from "node:assert/strict";
import test from "node:test";
import { createOrder, resetSeedData } from "../../apps/api/src/store.mjs";
import { localNoonDesiredTime } from "../helpers/fixtures.mjs";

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

test("BR-13: pickup with cod is rejected", () => {
  resetSeedData();
  const result = createOrder("customer@pizza-delivery.local", {
    fulfillment: "pickup",
    paymentMethod: "cash_on_delivery",
    desiredTime: localNoonDesiredTime(),
    lines: [{ menuItemId: "pizza-1", size: "M", quantity: 1, toppingIds: [] }],
  });
  assert.equal(result.error, "cod_requires_delivery");
});

test("BR-14: delivery without phone is rejected", () => {
  resetSeedData();
  const result = createOrder("customer@pizza-delivery.local", {
    fulfillment: "delivery",
    paymentMethod: "card",
    postalCode: "1000001",
    address: "東京都",
    desiredTime: localNoonDesiredTime(),
    lines: [{ menuItemId: "pizza-1", size: "M", quantity: 2, toppingIds: [] }],
  });
  assert.equal(result.error, "delivery_contact_required");
});

test("BR-14: trimmed postal code passes delivery area", () => {
  resetSeedData();
  const result = createOrder("customer@pizza-delivery.local", {
    fulfillment: "delivery",
    paymentMethod: "card",
    postalCode: " 1000001 ",
    address: " 東京都 ",
    phone: " 090-0000-0000 ",
    desiredTime: localNoonDesiredTime(),
    lines: [{ menuItemId: "pizza-1", size: "M", quantity: 2, toppingIds: [] }],
  });
  assert.equal(result.error, undefined);
  assert.equal(result.order?.postalCode, "1000001");
});

test("BR-15: toppings on side item rejected", () => {
  resetSeedData();
  const result = createOrder("customer@pizza-delivery.local", {
    fulfillment: "pickup",
    paymentMethod: "card",
    desiredTime: localNoonDesiredTime(),
    lines: [{ menuItemId: "side-1", quantity: 1, toppingIds: ["top-1"] }],
  });
  assert.equal(result.error, "toppings_pizza_only");
});