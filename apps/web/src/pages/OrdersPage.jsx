import { useEffect, useState } from "react";
import { PageShell } from "../components/PageShell.jsx";
import { apiJson } from "../lib/api.js";

export function OrdersPage({ user, onSignOut }) {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    apiJson("/api/orders")
      .then((d) => setOrders(d.orders ?? []))
      .catch(() => setError("注文一覧を取得できませんでした。"));
  }, []);
  return (
    <PageShell title="注文一覧" user={user} onSignOut={onSignOut}>
      {error ? <p className="form-error">{error}</p> : null}
      {orders ? (
        <table className="cred-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>顧客</th>
              <th>状態</th>
              <th>合計</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>{o.id}</td>
                <td>{o.customerId}</td>
                <td>{o.status}</td>
                <td>{o.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="muted">読み込み中…</p>
      )}
    </PageShell>
  );
}