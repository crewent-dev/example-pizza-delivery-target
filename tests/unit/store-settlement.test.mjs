import assert from "node:assert/strict";
import test from "node:test";
import {
  adminPatchMenu,
  completeDelivery,
  resetSeedData,
} from "../../apps/api/src/store.mjs";

test("BR-10: delivery completion uses snapshot total even when menu prices change", () => {
  resetSeedData();
  adminPatchMenu("pizza-1", { prices: { S: 900, M: 9000, L: 1500 } });

  const orderId = "ord-4";
  const result = completeDelivery(orderId, "driver@pizza-delivery.local", 1500);
  assert.equal(result.error, undefined);
  assert.equal(result.order?.status, "delivered");
});