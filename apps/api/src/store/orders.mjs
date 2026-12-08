import {
  assertDeliveryArea,
  assertMenuAvailable,
  assertMinimumOrder,
  assertOpenHours,
  assertPaymentForFulfillment,
  assertDeliveryContact,
  assertPizzaLimit,
  assertToppingsOnPizzaOnly,
} from "../domain/acceptance.mjs";
import { canCustomerCancel } from "../domain/order-status.mjs";
import { deliveryFeeFor, subtotalFromSnapshots } from "../domain/pricing.mjs";
import { memory } from "./memory.mjs";
import { serializeOrder } from "./serialize.mjs";

export function listOrdersForCustomer(customerId) {
  return memory.orders
    .filter((o) => o.customerId === customerId)
    .map((o) => serializeOrder(o));
}

export function getOrder(orderId) {
  const order = memory.orders.find((o) => o.id === orderId);
  if (!order) return null;
  return serializeOrder(order);
}

export function getOrderForCustomer(orderId, customerId) {
  const order = memory.orders.find((o) => o.id === orderId);
  if (!order) return { error: "not_found" };
  if (order.customerId !== customerId) return { error: "forbidden" };
  return { order: serializeOrder(order) };
}

export function createOrder(customerId, body) {
  const payment = assertPaymentForFulfillment(body.fulfillment, body.paymentMethod);
  if (!payment.ok) return { error: payment.error };

  const contact = assertDeliveryContact(body);
  if (!contact.ok) return { error: contact.error };

  let postalCode = body.postalCode;
  let address = body.address;
  let phone = body.phone;
  if (body.fulfillment === "delivery") {
    postalCode = body.postalCode.trim();
    address = body.address.trim();
    phone = body.phone.trim();
  }

  const menuList = [...memory.menuItems.values()];
  const avail = assertMenuAvailable(menuList, body.lines);
  if (!avail.ok) return avail;

  const toppingsOnPizza = assertToppingsOnPizzaOnly(body.lines, memory.menuItems);
  if (!toppingsOnPizza.ok) return { error: toppingsOnPizza.error };

  /** @type {Array<{ menuItemId: string, category: string, size?: string, quantity: number, unitPrice: number, toppingUnitTotal: number, toppingIds: string[] }>} */
  const resolved = [];
  for (const line of body.lines) {
    const menu = memory.menuItems.get(line.menuItemId);
    if (!menu) return { error: "menu_not_found" };
    if (menu.category === "pizza" && (!line.size || menu.prices?.[line.size] === undefined)) {
      return { error: "invalid_pizza_size" };
    }
    const unitPrice = menu.category === "pizza" ? menu.prices[line.size] : menu.price;
    let toppingUnitTotal = 0;
    for (const tid of line.toppingIds ?? []) {
      const t = memory.toppings.get(tid);
      if (!t || t.availability !== "on_sale") return { error: "topping_unavailable" };
      toppingUnitTotal += t.extraPrice;
    }
    resolved.push({
      menuItemId: line.menuItemId,
      category: menu.category,
      size: line.size,
      quantity: line.quantity,
      unitPrice,
      toppingUnitTotal,
      toppingIds: line.toppingIds ?? [],
    });
  }

  const pizzaLimit = assertPizzaLimit(resolved);
  if (!pizzaLimit.ok) return pizzaLimit;

  const hours = assertOpenHours(memory.storeSettings, body.desiredTime ?? "asap");
  if (!hours.ok) return hours;

  const subtotal = subtotalFromSnapshots(resolved);

  if (body.fulfillment === "delivery") {
    const area = assertDeliveryArea(postalCode, memory.storeSettings.deliveryAreas);
    if (!area.ok) return area;
    const minimum = assertMinimumOrder(subtotal, memory.storeSettings.minimumOrder);
    if (!minimum.ok) return minimum;
  }

  const deliveryFee = deliveryFeeFor(subtotal, body.fulfillment);
  const total = subtotal + deliveryFee;

  const order = {
    id: `ord-${memory.nextOrderSeq++}`,
    customerId,
    status: "received",
    fulfillment: body.fulfillment,
    paymentMethod: body.paymentMethod,
    postalCode,
    address,
    phone,
    desiredTime: body.desiredTime ?? "asap",
    lines: resolved.map((r) => ({
      menuItemId: r.menuItemId,
      size: r.size,
      quantity: r.quantity,
      unitPrice: r.unitPrice,
      toppingUnitTotal: r.toppingUnitTotal,
      toppingIds: r.toppingIds,
    })),
    snapshotSubtotal: subtotal,
    snapshotTotal: total,
  };
  memory.orders.push(order);
  return { order: serializeOrder(order) };
}

/** BR-7: received のみキャンセル可 */
export function cancelOrder(orderId, customerId) {
  const order = memory.orders.find((o) => o.id === orderId);
  if (!order) return { error: "not_found" };
  if (order.customerId !== customerId) return { error: "forbidden" };
  if (!canCustomerCancel(order.status)) return { error: "not_cancellable" };
  order.status = "cancelled";
  return { order: serializeOrder(order) };
}