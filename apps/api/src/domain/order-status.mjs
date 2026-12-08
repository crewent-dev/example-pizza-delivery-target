/** 注文状態遷移（ADR order-status-lifecycle / BR-7 の顧客キャンセルは API 側で未実装） */

const SHOP_TRANSITIONS = {
  received: ["accepted", "rejected"],
  accepted: ["baking", "cancelled"],
  baking: ["ready"],
  ready: ["out_for_delivery", "picked_up"],
  out_for_delivery: ["delivered"],
};

/**
 * @param {string} from
 * @param {string} to
 * @param {{ fulfillment: "delivery" | "pickup" }} order
 */
export function canShopTransition(from, to, order) {
  const allowed = SHOP_TRANSITIONS[from] ?? [];
  if (!allowed.includes(to)) return false;
  if (to === "out_for_delivery" && order.fulfillment !== "delivery") return false;
  if (to === "picked_up" && order.fulfillment !== "pickup") return false;
  return true;
}

/** 顧客キャンセルが仕様上許可される状態（単体テスト用。API は初回 BR-7 未実装） */
export function canCustomerCancel(status) {
  return status === "received";
}

/** 一度 baking に入ったら取り消せない */
export function bakingStarted(status) {
  return ["baking", "ready", "out_for_delivery", "delivered", "picked_up"].includes(status);
}