import { useEffect, useState } from "react";
import { PageShell } from "../components/PageShell.jsx";
import { apiJson } from "../lib/api.js";

export function DriverDeliveriesPage({ user, onSignOut }) {
  const [deliveries, setDeliveries] = useState(null);
  useEffect(() => {
    apiJson("/api/driver/deliveries").then((d) => setDeliveries(d.deliveries ?? []));
  }, []);
  return (
    <PageShell title="配達一覧" user={user} onSignOut={onSignOut}>
      {deliveries ? (
        <ul>
          {deliveries.map((d) => (
            <li key={d.orderId}>
              {d.orderId} — {d.address}（{d.phone}）
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">読み込み中…</p>
      )}
    </PageShell>
  );
}