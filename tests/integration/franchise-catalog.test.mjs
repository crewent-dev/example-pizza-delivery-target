import assert from "node:assert/strict";
import test from "node:test";

test("franchise catalog file exposes expected scale", async () => {
  const mod = await import("../../data/catalog/franchise-menu.mjs");
  assert.ok(mod.FRANCHISE_MENU_ITEMS.length >= 5000);
  assert.equal(
    mod.FRANCHISE_MENU_ITEMS.length,
    mod.FRANCHISE_CATALOG_META.generatedItemCount,
  );
  assert.equal(mod.FRANCHISE_MENU_ITEMS.at(-1).id, "fr-pizza-05200");
  assert.ok(mod.FRANCHISE_TOPPINGS.length >= 200);
  assert.equal(mod.FRANCHISE_MENU_ITEMS[0].category, "pizza");
  assert.equal(mod.FRANCHISE_MENU_ITEMS.at(-1).category, "pizza");
  assert.equal(mod.FRANCHISE_MENU_ITEMS[0].sku?.endsWith("-1"), true);
});

test("sliceFranchiseMenu paginates", async () => {
  const { sliceFranchiseMenu } = await import("../../apps/api/src/catalog/loader.mjs");
  const page = await sliceFranchiseMenu({ offset: 100, limit: 10 });
  assert.equal(page.items.length, 10);
  assert.equal(page.offset, 100);
  assert.ok(page.total >= 5000);
});

test("sliceFranchiseMenu search narrows total", async () => {
  const { sliceFranchiseMenu } = await import("../../apps/api/src/catalog/loader.mjs");
  const all = await sliceFranchiseMenu({ offset: 0, limit: 1 });
  const filtered = await sliceFranchiseMenu({ offset: 0, limit: 1, q: "fr-pizza-01000" });
  assert.ok(all.total > filtered.total);
  assert.equal(filtered.items[0]?.id, "fr-pizza-01000");
});

test("franchiseCatalogMeta matches file exports", async () => {
  const { franchiseCatalogMeta } = await import("../../apps/api/src/catalog/loader.mjs");
  const mod = await import("../../data/catalog/franchise-menu.mjs");
  const postal = await import("../../data/catalog/postal-areas.mjs");
  const meta = await franchiseCatalogMeta();
  assert.equal(meta.pizzaTotal, mod.FRANCHISE_MENU_ITEMS.length);
  assert.equal(meta.sides, mod.FRANCHISE_SIDE_ITEMS.length);
  assert.equal(meta.drinks, mod.FRANCHISE_DRINK_ITEMS.length);
  assert.equal(meta.toppings, mod.FRANCHISE_TOPPINGS.length);
  assert.equal(meta.postalAreas, postal.FRANCHISE_POSTAL_AREAS.length);
});