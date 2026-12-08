import { assertCashOnDeliverySettlement } from "../domain/settlement.mjs";
import { memory } from "./memory.mjs";
import { serializeDeliveryView, serializeOrder } from "./serialize.mjs";

/** BR-8/9: 担当かつ out_for_delivery のみ。住所はトップレベルのみ */
export function listDeliveriesForDriver(driverEmail) {
  return [...memory.deliveries.values()]
    .filter((d) => d.driverEmail === driverEmail)
    .map((d) => serializeDeliveryView(d))
    .filter(Boolean);
}

export function completeDelivery(orderId, driverEmail, receivedAmount) {
  const del = memory.deliveries.get(orderId);
  const order = memory.orders.find((o) => o.id === orderId);
  if (!order || !del) return { error: "not_found" };
  if (del.driverEmail !== driverEmail) return { error: "forbidden" };
  const total = order.snapshotTotal;
  const settle = assertCashOnDeliverySettlement(order.paymentMethod, total, receivedAmount);
  if (!settle.ok) return settle;
  order.status = "delivered";
  del.completedAt = new Date().toISOString();
  del.receivedAmount = receivedAmount;
  return { order: serializeOrder(order) };
}