import { useEffect, useState } from "react";
import { PageShell } from "../components/PageShell.jsx";
import { apiJson } from "../lib/api.js";

export function ShopOrdersPage({ user, onSignOut }) {
  const [orders, setOrders] = useState(null);
  useEffect(() => {
    apiJson("/api/shop/orders").then((d) => setOrders(d.orders ?? []));
  }, []);
  return (
    <PageShell title="店舗ボード" user={user} onSignOut={onSignOut}>
      {orders ? (
        <table className="cred-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>顧客</th>
              <th>状態</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>{o.id}</td>
                <td>{o.customerId}</td>
                <td>{o.status}</td>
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