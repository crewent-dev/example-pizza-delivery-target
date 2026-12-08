import { canShopTransition } from "../domain/order-status.mjs";
import { memory } from "./memory.mjs";
import { serializeOrder } from "./serialize.mjs";

export function shopListOrders(statusFilter) {
  let list = memory.orders;
  if (statusFilter) list = list.filter((o) => o.status === statusFilter);
  return list.map((o) => serializeOrder(o));
}

export function shopTransition(orderId, to) {
  const order = memory.orders.find((o) => o.id === orderId);
  if (!order) return { error: "not_found" };
  if (!canShopTransition(order.status, to, order)) return { error: "invalid_transition" };
  order.status = to;
  if (to === "picked_up" || to === "delivered") {
    const del = memory.deliveries.get(orderId);
    if (del) del.completedAt = new Date().toISOString();
  }
  return { order: serializeOrder(order) };
}

export function assignDriver(orderId, driverEmail) {
  const order = memory.orders.find((o) => o.id === orderId);
  if (!order) return { error: "not_found" };
  if (order.fulfillment !== "delivery") return { error: "not_delivery" };
  if (!canShopTransition(order.status, "out_for_delivery", order)) {
    return { error: "invalid_transition" };
  }
  order.status = "out_for_delivery";
  memory.deliveries.set(orderId, {
    orderId,
    driverEmail,
    assignedAt: new Date().toISOString(),
    address: order.address,
    phone: order.phone,
    postalCode: order.postalCode,
  });
  return { order: serializeOrder(order) };
}

export function patchMenuAvailability(menuId, availability) {
  const item = memory.menuItems.get(menuId);
  if (!item) return { error: "not_found" };
  if (!["on_sale", "sold_out"].includes(availability)) return { error: "invalid" };
  item.availability = availability;
  return { item: { ...item } };
}