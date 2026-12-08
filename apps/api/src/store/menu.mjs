import { paginateItems } from "../lib/pagination.mjs";
import { memory } from "./memory.mjs";

export function getStoreSettings() {
  return {
    ...memory.storeSettings,
    deliveryAreas: [...memory.storeSettings.deliveryAreas],
  };
}

export function listPublicMenu() {
  return [...memory.menuItems.values()]
    .filter((m) => m.availability !== "retired")
    .map((m) => ({ ...m, prices: m.prices ? { ...m.prices } : undefined }));
}

/** @param {{ offset?: number, limit?: number, q?: string }} query */
export function listPublicMenuPaged(query = {}) {
  return paginateItems(listPublicMenu(), {
    ...query,
    match: (m, q) => m.name.toLowerCase().includes(q) || m.id.toLowerCase().includes(q),
  });
}

export function listPublicToppings() {
  return [...memory.toppings.values()].map((t) => ({ ...t }));
}

export function registerMenuItem(item) {
  memory.menuItems.set(item.id, {
    id: item.id,
    name: item.name,
    category: item.category,
    availability: item.availability ?? "on_sale",
    prices: item.prices,
    price: item.price,
  });
}

export function registerTopping(topping) {
  memory.toppings.set(topping.id, {
    id: topping.id,
    name: topping.name,
    extraPrice: topping.extraPrice,
    availability: topping.availability ?? "on_sale",
  });
}

export function mergeDeliveryAreas(postalCodes) {
  const set = new Set(memory.storeSettings.deliveryAreas);
  for (const z of postalCodes) set.add(z);
  memory.storeSettings.deliveryAreas = [...set];
}