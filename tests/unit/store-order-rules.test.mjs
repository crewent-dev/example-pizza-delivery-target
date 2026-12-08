import assert from "node:assert/strict";
import test from "node:test";
import {
  adminPatchMenu,
  cancelOrder,
  completeDelivery,
  listDeliveriesForDriver,
  listOrdersForCustomer,
  resetSeedData,
} from "../../apps/api/src/store.mjs";

test("BR-5: order total ignores later menu price changes", () => {
  resetSeedData();
  const before = listOrdersForCustomer("customer@pizza-delivery.local").find((o) => o.id === "ord-1");
  adminPatchMenu("pizza-1", { prices: { S: 900, M: 9000, L: 1500 } });
  const after = listOrdersForCustomer("customer@pizza-delivery.local").find((o) => o.id === "ord-1");
  assert.equal(before.total, after.total);
});

test("BR-7: cancel only while received", () => {
  resetSeedData();
  const ok = cancelOrder("ord-1", "customer@pizza-delivery.local");
  assert.equal(ok.order?.status, "cancelled");
  resetSeedData();
  const denied = cancelOrder("ord-2", "customer@pizza-delivery.local");
  assert.equal(denied.error, "not_cancellable");
});

test("BR-8: driver sees only own deliveries", () => {
  resetSeedData();
  const d1 = listDeliveriesForDriver("driver@pizza-delivery.local");
  assert.ok(d1.some((r) => r.orderId === "ord-4"));
  assert.ok(!d1.some((r) => r.orderId === "ord-6"));
});

test("BR-9: completed delivery drops off driver list and order payload has no address", () => {
  resetSeedData();
  const active = listDeliveriesForDriver("driver@pizza-delivery.local").find((r) => r.orderId === "ord-4");
  assert.ok(active?.address);
  assert.equal(active.order?.address, undefined);
  completeDelivery("ord-4", "driver@pizza-delivery.local", 1500);
  const done = listDeliveriesForDriver("driver@pizza-delivery.local").find((r) => r.orderId === "ord-4");
  assert.equal(done, undefined);
});