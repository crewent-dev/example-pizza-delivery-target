/** 代引き完了（BR-10） */

/**
 * @param {"cash_on_delivery" | "card"} paymentMethod
 * @param {number} expectedTotal
 * @param {number | undefined} receivedAmount
 */
export function assertCashOnDeliverySettlement(paymentMethod, expectedTotal, receivedAmount) {
  if (paymentMethod !== "cash_on_delivery") return { ok: true };
  if (receivedAmount === undefined || receivedAmount !== expectedTotal) {
    return { ok: false, error: "cod_mismatch" };
  }
  return { ok: true };
}