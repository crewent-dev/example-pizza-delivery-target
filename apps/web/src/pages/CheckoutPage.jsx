import { useState } from "react";
import { PageShell } from "../components/PageShell.jsx";
import { apiJson } from "../lib/api.js";

export function CheckoutPage({ user, onSignOut }) {
  const [message, setMessage] = useState("");
  async function onSubmit(event) {
    event.preventDefault();
    setMessage("");
    try {
      const data = await apiJson("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          fulfillment: "delivery",
          paymentMethod: "cash_on_delivery",
          postalCode: "1000001",
          address: "東京都千代田区1-1",
          phone: "090-1111-2222",
          desiredTime: "asap",
          lines: [{ menuItemId: "pizza-1", size: "M", quantity: 2, toppingIds: [] }],
        }),
      });
      setMessage(`注文しました: ${data.order.id}`);
    } catch (e) {
      setMessage(e.message);
    }
  }
  return (
    <PageShell title="注文（サンプル）" user={user} onSignOut={onSignOut}>
      <form className="sign-in-form" onSubmit={onSubmit}>
        <p className="muted">マルゲリータ M を 2 枚、配達・代引きで確定します。</p>
        <button type="submit" className="btn primary">
          この内容で注文
        </button>
      </form>
      {message ? <p>{message}</p> : null}
    </PageShell>
  );
}