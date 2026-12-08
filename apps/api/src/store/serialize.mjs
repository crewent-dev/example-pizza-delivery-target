import { deliveryFeeFor } from "../domain/pricing.mjs";
import { memory } from "./memory.mjs";

/** BR-5: 明細の確定時単価と snapshot から合計を返す */
export function serializeOrder(order) {
  const lines = order.lines.map((line) => ({ ...line }));
  const subtotal = order.snapshotSubtotal;
  const deliveryFee = deliveryFeeFor(subtotal, order.fulfillment);
  return {
    id: order.id,
    customerId: order.customerId,
    status: order.status,
    fulfillment: order.fulfillment,
    paymentMethod: order.paymentMethod,
    postalCode: order.postalCode,
    address: order.address,
    phone: order.phone,
    desiredTime: order.desiredTime,
    lines,
    subtotal,
    deliveryFee,
    total: order.snapshotTotal,
  };
}

export function serializeOrderForDriver(order) {
  const full = serializeOrder(order);
  const { address: _a, phone: _p, postalCode: _z, ...summary } = full;
  return summary;
}

/** @param {object} del */
export function serializeDeliveryView(del) {
  const order = memory.orders.find((o) => o.id === del.orderId);
  if (!order || order.status !== "out_for_delivery") return null;
  return {
    orderId: del.orderId,
    driverEmail: del.driverEmail,
    status: order.status,
    address: del.address,
    phone: del.phone,
    postalCode: del.postalCode,
    order: serializeOrderForDriver(order),
  };
}