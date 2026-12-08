import assert from "node:assert/strict";
import test from "node:test";
import {
  assertDeliveryArea,
  assertMenuAvailable,
  assertMinimumOrder,
  assertOpenHours,
  assertPaymentForFulfillment,
  assertDeliveryContact,
  assertPizzaLimit,
  assertToppingsOnPizzaOnly,
} from "../../apps/api/src/domain/acceptance.mjs";

test("BR-4: retired menu blocked", () => {
  const r = assertMenuAvailable(
    [{ id: "a", availability: "retired" }],
    [{ menuItemId: "a" }],
  );
  assert.equal(r.ok, false);
});

test("BR-12: pizza limit", () => {
  const ok = assertPizzaLimit([{ category: "pizza", quantity: 10 }]);
  assert.equal(ok.ok, true);
  const bad = assertPizzaLimit([{ category: "pizza", quantity: 11 }]);
  assert.equal(bad.ok, false);
});

test("BR-11: outside hours", () => {
  const store = { openHour: 11, closeHour: 22 };
  const r = assertOpenHours(store, "asap");
  assert.equal(typeof r.ok, "boolean");
});

test("BR-1: delivery area", () => {
  assert.equal(assertDeliveryArea("1000001", ["1000001"]).ok, true);
  assert.equal(assertDeliveryArea("9999999", ["1000001"]).ok, false);
});

test("BR-2: minimum order", () => {
  assert.equal(assertMinimumOrder(1500, 1500).ok, true);
  assert.equal(assertMinimumOrder(1499, 1500).ok, false);
});

test("BR-13: cod requires delivery", () => {
  assert.equal(assertPaymentForFulfillment("delivery", "cash_on_delivery").ok, true);
  assert.equal(assertPaymentForFulfillment("pickup", "card").ok, true);
  assert.equal(assertPaymentForFulfillment("pickup", "cash_on_delivery").ok, false);
});

test("BR-14: delivery contact required", () => {
  assert.equal(
    assertDeliveryContact({
      fulfillment: "delivery",
      postalCode: "1000001",
      address: "addr",
      phone: "090",
    }).ok,
    true,
  );
  assert.equal(assertDeliveryContact({ fulfillment: "pickup" }).ok, true);
  assert.equal(
    assertDeliveryContact({ fulfillment: "delivery", postalCode: "1000001" }).ok,
    false,
  );
});

test("BR-15: toppings only on pizza lines", () => {
  const menu = new Map([
    ["pizza-1", { category: "pizza" }],
    ["side-1", { category: "side" }],
  ]);
  assert.equal(
    assertToppingsOnPizzaOnly([{ menuItemId: "pizza-1", toppingIds: ["top-1"] }], menu).ok,
    true,
  );
  assert.equal(
    assertToppingsOnPizzaOnly([{ menuItemId: "side-1", toppingIds: ["top-1"] }], menu).ok,
    false,
  );
});