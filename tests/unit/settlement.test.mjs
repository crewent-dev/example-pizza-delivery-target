import assert from "node:assert/strict";
import test from "node:test";
import { assertCashOnDeliverySettlement } from "../../apps/api/src/domain/settlement.mjs";

test("BR-10: cod must match total", () => {
  assert.equal(assertCashOnDeliverySettlement("card", 1000, undefined).ok, true);
  assert.equal(assertCashOnDeliverySettlement("cash_on_delivery", 1000, 1000).ok, true);
  assert.equal(assertCashOnDeliverySettlement("cash_on_delivery", 1000, 999).ok, false);
});