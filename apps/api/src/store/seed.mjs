import { deliveryFeeFor } from "../domain/pricing.mjs";
import { clearMemory, memory } from "./memory.mjs";

export function resetSeedData() {
  clearMemory();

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
    memory.menuItems.set(id, {
      id,
      name,
      category: "pizza",
      availability: name.startsWith("季節") ? "retired" : "on_sale",
      prices,
    });
  });
  memory.menuItems.set("side-1", {
    id: "side-1",
    name: "ガーリックブレッド",
    category: "side",
    availability: "on_sale",
    price: 450,
  });
  memory.menuItems.set("side-2", {
    id: "side-2",
    name: "ポテト",
    category: "side",
    availability: "sold_out",
    price: 400,
  });
  memory.menuItems.set("drink-1", {
    id: "drink-1",
    name: "コーラ",
    category: "drink",
    availability: "on_sale",
    price: 200,
  });
  memory.menuItems.set("drink-2", {
    id: "drink-2",
    name: "オレンジ",
    category: "drink",
    availability: "on_sale",
    price: 200,
  });

  memory.toppings.set("top-1", { id: "top-1", name: "チーズ増し", extraPrice: 200, availability: "on_sale" });
  memory.toppings.set("top-2", { id: "top-2", name: "ベーコン", extraPrice: 250, availability: "on_sale" });
  memory.toppings.set("top-3", { id: "top-3", name: "しめじ", extraPrice: 150, availability: "sold_out" });
  memory.toppings.set("top-4", { id: "top-4", name: "オリーブ", extraPrice: 100, availability: "on_sale" });

  const seedOrders = [
    { customerId: "customer@pizza-delivery.local", status: "received", fulfillment: "delivery" },
    { customerId: "customer@pizza-delivery.local", status: "baking", fulfillment: "delivery" },
    { customerId: "customer@pizza-delivery.local", status: "delivered", fulfillment: "delivery" },
    {
      customerId: "customer2@pizza-delivery.local",
      status: "out_for_delivery",
      fulfillment: "delivery",
      driver: "driver@pizza-delivery.local",
    },
    { customerId: "customer2@pizza-delivery.local", status: "picked_up", fulfillment: "pickup" },
    {
      customerId: "customer2@pizza-delivery.local",
      status: "out_for_delivery",
      fulfillment: "delivery",
      driver: "driver2@pizza-delivery.local",
    },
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
      id: `ord-${memory.nextOrderSeq++}`,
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
    memory.orders.push(order);
    if (s.driver && s.status === "out_for_delivery") {
      memory.deliveries.set(order.id, {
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