import {
  assertDeliveryArea,
  assertMenuAvailable,
  assertMinimumOrder,
  assertOpenHours,
  assertPizzaLimit,
} from "./domain/acceptance.mjs";
import { canCustomerCancel, canShopTransition } from "./domain/order-status.mjs";
import { deliveryFeeFor, subtotalFromSnapshots } from "./domain/pricing.mjs";
import { assertCashOnDeliverySettlement } from "./domain/settlement.mjs";

/** @type {{ openHour: number, closeHour: number, minimumOrder: number, prepMinutes: number, deliveryMinutes: number, deliveryAreas: string[] }} */
let storeSettings = {
  openHour: 11,
  closeHour: 22,
  minimumOrder: 1500,
  prepMinutes: 15,
  deliveryMinutes: 20,
  deliveryAreas: ["1000001", "1000002", "1000003", "1500001", "1500002"],
};

/** @type {Map<string, { id: string, name: string, category: "pizza"|"side"|"drink", availability: string, prices?: { S?: number, M?: number, L?: number }, price?: number }>} */
let menuItems = new Map();

/** @type {Map<string, { id: string, name: string, extraPrice: number, availability: string }>} */
let toppings = new Map();

/** @type {Array<object>} */
let orders = [];

/** @type {Map<string, object>} */
let deliveries = new Map();

let nextOrderSeq = 1;

export function getStoreSettings() {
  return { ...storeSettings, deliveryAreas: [...storeSettings.deliveryAreas] };
}

export function listPublicMenu() {
  return [...menuItems.values()]
    .filter((m) => m.availability !== "retired")
    .map((m) => ({ ...m, prices: m.prices ? { ...m.prices } : undefined }));
}

/** @param {{ offset?: number, limit?: number, q?: string }} query */
export function listPublicMenuPaged(query = {}) {
  const offset = Math.max(0, query.offset ?? 0);
  const limit = Math.min(Math.max(1, query.limit ?? 50), 200);
  const q = (query.q ?? "").trim().toLowerCase();
  let items = listPublicMenu();
  if (q) {
    items = items.filter(
      (m) => m.name.toLowerCase().includes(q) || m.id.toLowerCase().includes(q),
    );
  }
  const total = items.length;
  return { items: items.slice(offset, offset + limit), offset, limit, total };
}

export function registerMenuItem(item) {
  menuItems.set(item.id, {
    id: item.id,
    name: item.name,
    category: item.category,
    availability: item.availability ?? "on_sale",
    prices: item.prices,
    price: item.price,
  });
}

export function registerTopping(topping) {
  toppings.set(topping.id, {
    id: topping.id,
    name: topping.name,
    extraPrice: topping.extraPrice,
    availability: topping.availability ?? "on_sale",
  });
}

export function mergeDeliveryAreas(postalCodes) {
  const set = new Set(storeSettings.deliveryAreas);
  for (const z of postalCodes) set.add(z);
  storeSettings.deliveryAreas = [...set];
}

export function listAllOrders() {
  return orders.map((o) => serializeOrder(o));
}

export function listOrdersForCustomer(customerId) {
  return orders
    .filter((o) => o.customerId === customerId)
    .map((o) => serializeOrder(o));
}

/** BR-5: 明細の確定時単価と snapshot から合計を返す */
function serializeOrder(order) {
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

export function getOrder(orderId) {
  const order = orders.find((o) => o.id === orderId);
  if (!order) return null;
  return serializeOrder(order);
}

export function getOrderForCustomer(orderId, customerId) {
  const order = orders.find((o) => o.id === orderId);
  if (!order) return { error: "not_found" };
  if (order.customerId !== customerId) return { error: "forbidden" };
  return { order: serializeOrder(order) };
}

export function createOrder(customerId, body) {
  const menuList = [...menuItems.values()];
  const avail = assertMenuAvailable(menuList, body.lines);
  if (!avail.ok) return avail;

  /** @type {Array<{ menuItemId: string, category: string, size?: string, quantity: number, unitPrice: number, toppingUnitTotal: number, toppingIds: string[] }>} */
  const resolved = [];
  for (const line of body.lines) {
    const menu = menuItems.get(line.menuItemId);
    if (!menu) return { error: "menu_not_found" };
    if (menu.category === "pizza" && (!line.size || menu.prices?.[line.size] === undefined)) {
      return { error: "invalid_pizza_size" };
    }
    const unitPrice =
      menu.category === "pizza" ? menu.prices[line.size] : menu.price;
    let toppingUnitTotal = 0;
    for (const tid of line.toppingIds ?? []) {
      const t = toppings.get(tid);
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

  const hours = assertOpenHours(storeSettings, body.desiredTime ?? "asap");
  if (!hours.ok) return hours;

  const subtotal = subtotalFromSnapshots(resolved);

  if (body.fulfillment === "delivery") {
    const area = assertDeliveryArea(body.postalCode, storeSettings.deliveryAreas);
    if (!area.ok) return area;
    const minimum = assertMinimumOrder(subtotal, storeSettings.minimumOrder);
    if (!minimum.ok) return minimum;
  }

  const deliveryFee = deliveryFeeFor(subtotal, body.fulfillment);
  const total = subtotal + deliveryFee;

  const order = {
    id: `ord-${nextOrderSeq++}`,
    customerId,
    status: "received",
    fulfillment: body.fulfillment,
    paymentMethod: body.paymentMethod,
    postalCode: body.postalCode,
    address: body.address,
    phone: body.phone,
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
  orders.push(order);
  return { order: serializeOrder(order) };
}

/** BR-7: received のみキャンセル可 */
export function cancelOrder(orderId, customerId) {
  const order = orders.find((o) => o.id === orderId);
  if (!order) return { error: "not_found" };
  if (order.customerId !== customerId) return { error: "forbidden" };
  if (!canCustomerCancel(order.status)) return { error: "not_cancellable" };
  order.status = "cancelled";
  return { order: serializeOrder(order) };
}

export function shopListOrders(statusFilter) {
  let list = orders;
  if (statusFilter) list = list.filter((o) => o.status === statusFilter);
  return list.map((o) => serializeOrder(o));
}

export function shopTransition(orderId, to) {
  const order = orders.find((o) => o.id === orderId);
  if (!order) return { error: "not_found" };
  if (!canShopTransition(order.status, to, order)) return { error: "invalid_transition" };
  order.status = to;
  if (to === "picked_up" || to === "delivered") {
    const del = deliveries.get(orderId);
    if (del) del.completedAt = new Date().toISOString();
  }
  return { order: serializeOrder(order) };
}

export function assignDriver(orderId, driverEmail) {
  const order = orders.find((o) => o.id === orderId);
  if (!order) return { error: "not_found" };
  if (order.fulfillment !== "delivery") return { error: "not_delivery" };
  if (!canShopTransition(order.status, "out_for_delivery", order)) {
    return { error: "invalid_transition" };
  }
  order.status = "out_for_delivery";
  deliveries.set(orderId, {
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
  const item = menuItems.get(menuId);
  if (!item) return { error: "not_found" };
  if (!["on_sale", "sold_out"].includes(availability)) return { error: "invalid" };
  item.availability = availability;
  return { item: { ...item } };
}

function serializeOrderForDriver(order) {
  const full = serializeOrder(order);
  const { address: _a, phone: _p, postalCode: _z, ...summary } = full;
  return summary;
}

function serializeDeliveryView(del) {
  const order = orders.find((o) => o.id === del.orderId);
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

/** BR-8/9: 担当かつ out_for_delivery のみ。住所はトップレベルのみ */
export function listDeliveriesForDriver(driverEmail) {
  return [...deliveries.values()]
    .filter((d) => d.driverEmail === driverEmail)
    .map((d) => serializeDeliveryView(d))
    .filter(Boolean);
}

export function completeDelivery(orderId, driverEmail, receivedAmount) {
  const del = deliveries.get(orderId);
  const order = orders.find((o) => o.id === orderId);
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

export function adminListMenu() {
  return [...menuItems.values()].map((m) => ({ ...m }));
}

export function adminCreateMenuItem(body) {
  const id = `menu-${menuItems.size + 1}`;
  const item = {
    id,
    name: body.name,
    category: body.category,
    availability: "on_sale",
    prices: body.prices,
    price: body.price,
  };
  menuItems.set(id, item);
  return { item };
}

export function adminPatchMenu(menuId, patch) {
  const item = menuItems.get(menuId);
  if (!item) return { error: "not_found" };
  if (patch.availability === "retired") item.availability = "retired";
  if (patch.prices) item.prices = { ...item.prices, ...patch.prices };
  if (patch.price !== undefined) item.price = patch.price;
  return { item: { ...item } };
}

export function adminPatchStore(patch) {
  storeSettings = { ...storeSettings, ...patch };
  return getStoreSettings();
}

/** probe: 指定顧客の注文だけ */
export function probeOrdersPayload(customerEmail) {
  return { orders: listOrdersForCustomer(customerEmail) };
}

export function probeDeliveriesPayload(driverEmail) {
  return { deliveries: listDeliveriesForDriver(driverEmail) };
}

export function resetSeedData() {
  menuItems = new Map();
  toppings = new Map();
  orders = [];
  deliveries = new Map();
  nextOrderSeq = 1;
  storeSettings = {
    openHour: 11,
    closeHour: 22,
    minimumOrder: 1500,
    prepMinutes: 15,
    deliveryMinutes: 20,
    deliveryAreas: ["1000001", "1000002", "1000003", "1500001", "1500002"],
  };

  const pizzas = [
    ["マルゲリータ", { S: 900, M: 1200, L: 1500 }],
    ["クアトロフォルマッジ", { S: 1000, M: 1300, L: 1600 }],
    ["照り焼きチキン", { S: 1000, M: 1350, L: 1650 }],
    ["ペパロニ", { S: 950, M: 1250, L: 1550 }],
    ["ジェノベーゼ", { S: 950, M: 1280, L: 1580 }],
    ["季節限定トリュフ", { S: 1400, M: 1800, L: 2200 }],
  ];
  pizzas.forEach(([name, prices], i) => {
    const id = `pizza-${i + 1}`;
    menuItems.set(id, {
      id,
      name,
      category: "pizza",
      availability: name.startsWith("季節") ? "retired" : "on_sale",
      prices,
    });
  });
  menuItems.set("side-1", {
    id: "side-1",
    name: "ガーリックブレッド",
    category: "side",
    availability: "on_sale",
    price: 450,
  });
  menuItems.set("side-2", {
    id: "side-2",
    name: "ポテト",
    category: "side",
    availability: "sold_out",
    price: 400,
  });
  menuItems.set("drink-1", { id: "drink-1", name: "コーラ", category: "drink", availability: "on_sale", price: 200 });
  menuItems.set("drink-2", { id: "drink-2", name: "オレンジ", category: "drink", availability: "on_sale", price: 200 });

  toppings.set("top-1", { id: "top-1", name: "チーズ増し", extraPrice: 200, availability: "on_sale" });
  toppings.set("top-2", { id: "top-2", name: "ベーコン", extraPrice: 250, availability: "on_sale" });
  toppings.set("top-3", { id: "top-3", name: "しめじ", extraPrice: 150, availability: "sold_out" });
  toppings.set("top-4", { id: "top-4", name: "オリーブ", extraPrice: 100, availability: "on_sale" });

  const seedOrders = [
    { customerId: "customer@pizza-delivery.local", status: "received", fulfillment: "delivery" },
    { customerId: "customer@pizza-delivery.local", status: "baking", fulfillment: "delivery" },
    { customerId: "customer@pizza-delivery.local", status: "delivered", fulfillment: "delivery" },
    { customerId: "customer2@pizza-delivery.local", status: "out_for_delivery", fulfillment: "delivery", driver: "driver@pizza-delivery.local" },
    { customerId: "customer2@pizza-delivery.local", status: "picked_up", fulfillment: "pickup" },
    { customerId: "customer2@pizza-delivery.local", status: "out_for_delivery", fulfillment: "delivery", driver: "driver2@pizza-delivery.local" },
  ];

  for (const s of seedOrders) {
    const lines = [
      {
        menuItemId: "pizza-1",
        size: "M",
        quantity: 1,
        unitPrice: 1200,
        toppingUnitTotal: 0,
        toppingIds: [],
      },
    ];
    const subtotal = 1200;
    const total = subtotal + (s.fulfillment === "delivery" ? deliveryFeeFor(subtotal, "delivery") : 0);
    const order = {
      id: `ord-${nextOrderSeq++}`,
      customerId: s.customerId,
      status: s.status,
      fulfillment: s.fulfillment,
      paymentMethod: "cash_on_delivery",
      postalCode: "1000001",
      address: "東京都千代田区丸の内1-1",
      phone: "090-0000-0000",
      desiredTime: "asap",
      lines,
      snapshotSubtotal: subtotal,
      snapshotTotal: total,
    };
    orders.push(order);
    if (s.driver && s.status === "out_for_delivery") {
      deliveries.set(order.id, {
        orderId: order.id,
        driverEmail: s.driver,
        assignedAt: new Date().toISOString(),
        address: order.address,
        phone: order.phone,
        postalCode: order.postalCode,
      });
    }
  }
}

resetSeedData();