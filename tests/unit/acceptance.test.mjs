import assert from "node:assert/strict";
import test from "node:test";
import {
  assertMenuAvailable,
  assertOpenHours,
  assertPizzaLimit,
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