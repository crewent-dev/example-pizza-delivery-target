import {
  FRANCHISE_CATALOG_META,
  FRANCHISE_DRINK_ITEMS,
  FRANCHISE_MENU_ITEMS,
  FRANCHISE_SIDE_ITEMS,
  FRANCHISE_TOPPINGS,
} from "../../../../data/catalog/franchise-menu.mjs";
import { FRANCHISE_POSTAL_AREAS } from "../../../../data/catalog/postal-areas.mjs";
import { mergeDeliveryAreas, registerMenuItem, registerTopping } from "../store.mjs";

/**
 * @param {{ menuLimit?: number, includeToppings?: boolean }} [options]
 */
export function appendFranchiseCatalogToStore(options = {}) {
  const menuLimit = options.menuLimit ?? 800;
  const includeToppings = options.includeToppings ?? true;

  for (const item of FRANCHISE_MENU_ITEMS.slice(0, menuLimit)) {
    registerMenuItem(item);
  }
  for (const item of FRANCHISE_SIDE_ITEMS) {
    registerMenuItem(item);
  }
  for (const item of FRANCHISE_DRINK_ITEMS) {
    registerMenuItem(item);
  }
  if (includeToppings) {
    for (const top of FRANCHISE_TOPPINGS) {
      registerTopping(top);
    }
  }
  if (menuLimit > 0 && FRANCHISE_POSTAL_AREAS.length) {
    mergeDeliveryAreas(FRANCHISE_POSTAL_AREAS.map((a) => a.postalCode));
  }
}

export function franchiseCatalogMeta() {
  return {
    ...FRANCHISE_CATALOG_META,
    pizzaTotal: FRANCHISE_MENU_ITEMS.length,
    sides: FRANCHISE_SIDE_ITEMS.length,
    drinks: FRANCHISE_DRINK_ITEMS.length,
    toppings: FRANCHISE_TOPPINGS.length,
    postalAreas: FRANCHISE_POSTAL_AREAS.length,
  };
}

/** @param {{ offset?: number, limit?: number, q?: string }} query */
export function sliceFranchiseMenu(query = {}) {
  const offset = query.offset ?? 0;
  const limit = Math.min(query.limit ?? 50, 200);
  const q = (query.q ?? "").trim().toLowerCase();
  let list = FRANCHISE_MENU_ITEMS;
  if (q) {
    list = list.filter((item) => item.name.toLowerCase().includes(q) || item.id.includes(q));
  }
  const items = list.slice(offset, offset + limit);
  return { items, offset, limit, total: list.length };
}