/** 配達料・合計（BR-3: 小計 2,500 円以上で配達料無料） */

const DEFAULT_DELIVERY_FEE = 300;
const FREE_DELIVERY_THRESHOLD = 2500;

/**
 * @param {number} subtotal
 * @param {"delivery" | "pickup"} fulfillment
 */
export function deliveryFeeFor(subtotal, fulfillment) {
  if (fulfillment !== "delivery") return 0;
  if (subtotal >= FREE_DELIVERY_THRESHOLD) return 0;
  return DEFAULT_DELIVERY_FEE;
}

/**
 * 明細スナップショットから小計を計算（BR-5 正しい経路）
 * @param {{ unitPrice: number, quantity: number, toppingUnitTotal: number }[]} lines
 */
export function subtotalFromSnapshots(lines) {
  return lines.reduce(
    (sum, line) => sum + (line.unitPrice + line.toppingUnitTotal) * line.quantity,
    0,
  );
}

/**
 * @param {number} subtotal
 * @param {"delivery" | "pickup"} fulfillment
 */
export function grandTotalFromSnapshots(subtotal, fulfillment) {
  return subtotal + deliveryFeeFor(subtotal, fulfillment);
}