import assert from "node:assert/strict";
import test from "node:test";
import { listPublicToppings, resetSeedData } from "../../apps/api/src/store.mjs";

test("public toppings list includes seed items", () => {
  resetSeedData();
  const rows = listPublicToppings();
  assert.ok(rows.length >= 4);
  assert.ok(rows.some((t) => t.id === "top-1" && t.name === "チーズ増し"));
});