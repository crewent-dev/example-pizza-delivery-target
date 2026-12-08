import assert from "node:assert/strict";
import test from "node:test";
import { httpStatusForCreateOrderError } from "../../apps/api/src/schemas/orders.mjs";

test("unprocessable domain errors map to 422", () => {
  for (const code of [
    "outside_hours",
    "outside_delivery_area",
    "below_minimum_order",
    "cod_requires_delivery",
    "delivery_contact_required",
  ]) {
    assert.equal(httpStatusForCreateOrderError(code), 422, code);
  }
});

test("client errors map to 400", () => {
  assert.equal(httpStatusForCreateOrderError("menu_unavailable"), 400);
  assert.equal(httpStatusForCreateOrderError("toppings_pizza_only"), 400);
  assert.equal(httpStatusForCreateOrderError("pizza_limit"), 400);
});