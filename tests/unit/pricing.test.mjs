import assert from "node:assert/strict";
import test from "node:test";
import { deliveryFeeFor, grandTotalFromSnapshots, subtotalFromSnapshots } from "../../apps/api/src/domain/pricing.mjs";

test("BR-3: delivery fee waived at 2500", () => {
  assert.equal(deliveryFeeFor(2499, "delivery"), 300);
  assert.equal(deliveryFeeFor(2500, "delivery"), 0);
  assert.equal(deliveryFeeFor(3000, "delivery"), 0);
  assert.equal(deliveryFeeFor(3000, "pickup"), 0);
});

test("subtotal from snapshots", () => {
  const sub = subtotalFromSnapshots([
    { unitPrice: 1000, quantity: 2, toppingUnitTotal: 100 },
  ]);
  assert.equal(sub, 2200);
  assert.equal(grandTotalFromSnapshots(sub, "delivery"), 2500);
});