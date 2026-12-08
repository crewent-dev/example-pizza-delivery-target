/** 注文確定時の検査（BR-1〜4, BR-11〜15） */

const MAX_PIZZA_PER_ORDER = 10;

/**
 * BR-4: sold_out / retired は注文不可
 * @param {{ availability: string, id: string }[]} menuItems
 * @param {{ menuItemId: string }[]} lines
 */
export function assertMenuAvailable(menuItems, lines) {
  const byId = new Map(menuItems.map((m) => [m.id, m]));
  for (const line of lines) {
    const item = byId.get(line.menuItemId);
    if (!item) return { ok: false, error: "menu_not_found" };
    if (item.availability !== "on_sale") return { ok: false, error: "menu_unavailable" };
  }
  return { ok: true };
}

/**
 * BR-12: ピザ合計枚数
 * @param {{ category: string, quantity: number }[]} resolvedLines
 */
export function assertPizzaLimit(resolvedLines) {
  const pizzas = resolvedLines
    .filter((l) => l.category === "pizza")
    .reduce((n, l) => n + l.quantity, 0);
  if (pizzas > MAX_PIZZA_PER_ORDER) return { ok: false, error: "pizza_limit" };
  return { ok: true };
}

/**
 * BR-11: 営業時間（簡易: openHour-closeHour のみ、seed は 11-22）
 * @param {{ openHour: number, closeHour: number }} store
 * @param {"asap" | string} desiredTime iso or asap
 */
export function assertOpenHours(store, desiredTime) {
  if (desiredTime === "asap") {
    const hour = new Date().getHours();
    if (hour < store.openHour || hour >= store.closeHour) {
      return { ok: false, error: "outside_hours" };
    }
    return { ok: true };
  }
  const d = new Date(desiredTime);
  const hour = d.getHours();
  if (hour < store.openHour || hour >= store.closeHour) {
    return { ok: false, error: "outside_hours" };
  }
  return { ok: true };
}

/** BR-1: 配達先郵便番号が配達エリア内 */
export function assertDeliveryArea(postalCode, areas) {
  if (!postalCode || !areas.includes(postalCode)) {
    return { ok: false, error: "outside_delivery_area" };
  }
  return { ok: true };
}

/** BR-2: 配達時の最低注文金額 */
export function assertMinimumOrder(subtotal, minimum) {
  if (subtotal < minimum) return { ok: false, error: "below_minimum_order" };
  return { ok: true };
}

/** BR-13: 代引きは配達のみ */
export function assertPaymentForFulfillment(fulfillment, paymentMethod) {
  if (fulfillment === "pickup" && paymentMethod === "cash_on_delivery") {
    return { ok: false, error: "cod_requires_delivery" };
  }
  return { ok: true };
}

/** BR-14: 配達先の連絡先 */
export function assertDeliveryContact(body) {
  if (body.fulfillment !== "delivery") return { ok: true };
  const postalCode = body.postalCode?.trim();
  const address = body.address?.trim();
  const phone = body.phone?.trim();
  if (!postalCode || !address || !phone) {
    return { ok: false, error: "delivery_contact_required" };
  }
  return { ok: true };
}

/**
 * BR-15: トッピングはピザのみ
 * @param {{ menuItemId: string, toppingIds?: string[] }[]} lines
 * @param {Map<string, { category: string }>} menuItems
 */
export function assertToppingsOnPizzaOnly(lines, menuItems) {
  for (const line of lines) {
    if ((line.toppingIds?.length ?? 0) === 0) continue;
    const menu = menuItems.get(line.menuItemId);
    if (!menu || menu.category !== "pizza") {
      return { ok: false, error: "toppings_pizza_only" };
    }
  }
  return { ok: true };
}