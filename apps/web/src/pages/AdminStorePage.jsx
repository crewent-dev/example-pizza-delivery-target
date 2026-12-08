import { useEffect, useState } from "react";
import { PageShell } from "../components/PageShell.jsx";
import { apiJson } from "../lib/api.js";

export function AdminStorePage({ user, onSignOut }) {
  const [store, setStore] = useState(null);
  useEffect(() => {
    apiJson("/api/store").then(setStore);
  }, []);
  return (
    <PageShell title="店舗設定" user={user} onSignOut={onSignOut}>
      {store ? (
        <ul>
          <li>
            営業: {store.openHour}:00 — {store.closeHour}:00
          </li>
          <li>最低注文: {store.minimumOrder} 円</li>
          <li>配達エリア: {store.deliveryAreas?.join(", ")}</li>
        </ul>
      ) : (
        <p className="muted">読み込み中…</p>
      )}
    </PageShell>
  );
}