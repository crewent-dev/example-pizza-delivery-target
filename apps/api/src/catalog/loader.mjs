import { paginateItems } from "../lib/pagination.mjs";
import { mergeDeliveryAreas, registerMenuItem, registerTopping } from "../store.mjs";
import { loadFranchiseMenuModule, loadPostalAreasModule } from "./franchise-data.mjs";

/**
 * @param {{ menuLimit?: number, includeToppings?: boolean }} [options]
 */
export async function appendFranchiseCatalogToStore(options = {}) {
  const menuLimit = options.menuLimit ?? 800;
  const includeToppings = options.includeToppings ?? true;
  const franchise = await loadFranchiseMenuModule();

  for (const item of franchise.FRANCHISE_MENU_ITEMS.slice(0, menuLimit)) {
    registerMenuItem(item);
  }
  for (const item of franchise.FRANCHISE_SIDE_ITEMS) {
    registerMenuItem(item);
  }
  for (const item of franchise.FRANCHISE_DRINK_ITEMS) {
    registerMenuItem(item);
  }
  if (includeToppings) {
    for (const top of franchise.FRANCHISE_TOPPINGS) {
      registerTopping(top);
    }
  }
  if (menuLimit > 0) {
    const postal = await loadPostalAreasModule();
    if (postal.FRANCHISE_POSTAL_AREAS.length) {
      mergeDeliveryAreas(postal.FRANCHISE_POSTAL_AREAS.map((a) => a.postalCode));
    }
  }
}

export async function franchiseCatalogMeta() {
  const franchise = await loadFranchiseMenuModule();
  const postal = await loadPostalAreasModule();
  return {
    ...franchise.FRANCHISE_CATALOG_META,
    pizzaTotal: franchise.FRANCHISE_MENU_ITEMS.length,
    sides: franchise.FRANCHISE_SIDE_ITEMS.length,
    drinks: franchise.FRANCHISE_DRINK_ITEMS.length,
    toppings: franchise.FRANCHISE_TOPPINGS.length,
    postalAreas: postal.FRANCHISE_POSTAL_AREAS.length,
  };
}

/** @param {{ offset?: number, limit?: number, q?: string }} query */
export async function sliceFranchiseMenu(query = {}) {
  const franchise = await loadFranchiseMenuModule();
  return paginateItems(franchise.FRANCHISE_MENU_ITEMS, {
    ...query,
    match: (item, q) => item.name.toLowerCase().includes(q) || item.id.includes(q),
  });
}