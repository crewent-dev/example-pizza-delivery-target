import { useCallback, useEffect, useState } from "react";
import { PageShell } from "../components/PageShell.jsx";
import { apiJson } from "../lib/api.js";

export function AdminMenuPage({ user, onSignOut }) {
  const [items, setItems] = useState(null);
  const reload = useCallback(() => apiJson("/api/admin/menu").then((d) => setItems(d.items ?? [])), []);
  useEffect(() => {
    reload();
  }, [reload]);
  return (
    <PageShell title="メニュー管理" user={user} onSignOut={onSignOut}>
      {items ? (
        <table className="cred-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>名前</th>
              <th>状態</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.name}</td>
                <td>{item.availability}</td>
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