import assert from "node:assert/strict";
import test from "node:test";
import { canCustomerCancel, canShopTransition } from "../../apps/api/src/domain/order-status.mjs";

test("shop transitions", () => {
  assert.equal(canShopTransition("received", "accepted", { fulfillment: "delivery" }), true);
  assert.equal(canShopTransition("ready", "out_for_delivery", { fulfillment: "delivery" }), true);
  assert.equal(canShopTransition("ready", "picked_up", { fulfillment: "pickup" }), true);
  assert.equal(canShopTransition("ready", "picked_up", { fulfillment: "delivery" }), false);
});

test("customer cancel rule in domain", () => {
  assert.equal(canCustomerCancel("received"), true);
  assert.equal(canCustomerCancel("baking"), false);
});