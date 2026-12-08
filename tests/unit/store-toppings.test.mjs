import assert from "node:assert/strict";
import test from "node:test";
import { createOrder, resetSeedData } from "../../apps/api/src/store.mjs";
import { localNoonDesiredTime } from "../helpers/fixtures.mjs";

test("sold_out topping is rejected", () => {
  resetSeedData();
  const result = createOrder("customer@pizza-delivery.local", {
    fulfillment: "pickup",
    paymentMethod: "card",
    desiredTime: localNoonDesiredTime(),
    lines: [{ menuItemId: "pizza-1", size: "M", quantity: 1, toppingIds: ["top-3"] }],
  });
  assert.equal(result.error, "topping_unavailable");
});

test("valid toppings increase snapshot subtotal", () => {
  resetSeedData();
  const result = createOrder("customer@pizza-delivery.local", {
    fulfillment: "pickup",
    paymentMethod: "card",
    desiredTime: localNoonDesiredTime(),
    lines: [
      {
        menuItemId: "pizza-1",
        size: "M",
        quantity: 1,
        toppingIds: ["top-1", "top-2"],
      },
    ],
  });
  assert.equal(result.error, undefined);
  assert.equal(result.order?.subtotal, 1200 + 200 + 250);
});