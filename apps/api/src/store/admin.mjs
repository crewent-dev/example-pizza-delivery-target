import { getStoreSettings } from "./menu.mjs";
import { memory } from "./memory.mjs";

export function adminListMenu() {
  return [...memory.menuItems.values()].map((m) => ({ ...m }));
}

export function adminCreateMenuItem(body) {
  const id = `menu-${memory.menuItems.size + 1}`;
  const item = {
    id,
    name: body.name,
    category: body.category,
    availability: "on_sale",
    prices: body.prices,
    price: body.price,
  };
  memory.menuItems.set(id, item);
  return { item };
}

export function adminPatchMenu(menuId, patch) {
  const item = memory.menuItems.get(menuId);
  if (!item) return { error: "not_found" };
  if (patch.availability === "retired") item.availability = "retired";
  if (patch.prices) item.prices = { ...item.prices, ...patch.prices };
  if (patch.price !== undefined) item.price = patch.price;
  return { item: { ...item } };
}

export function adminPatchStore(patch) {
  memory.storeSettings = { ...memory.storeSettings, ...patch };
  return getStoreSettings();
}