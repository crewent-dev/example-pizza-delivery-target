import assert from "node:assert/strict";
import test from "node:test";

test("franchise catalog file exposes expected scale", async () => {
  const mod = await import("../../data/catalog/franchise-menu.mjs");
  assert.ok(mod.FRANCHISE_MENU_ITEMS.length >= 4000);
  assert.ok(mod.FRANCHISE_TOPPINGS.length >= 200);
  assert.equal(mod.FRANCHISE_MENU_ITEMS[0].category, "pizza");
  assert.equal(mod.FRANCHISE_MENU_ITEMS.at(-1).category, "pizza");
});

test("sliceFranchiseMenu paginates", async () => {
  const { sliceFranchiseMenu } = await import("../../apps/api/src/catalog/loader.mjs");
  const page = sliceFranchiseMenu({ offset: 100, limit: 10 });
  assert.equal(page.items.length, 10);
  assert.equal(page.offset, 100);
  assert.ok(page.total >= 4000);
});