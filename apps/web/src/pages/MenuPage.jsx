import { useEffect, useState } from "react";
import { PageShell } from "../components/PageShell.jsx";
import { apiJson } from "../lib/api.js";

export function MenuPage({ user, onSignOut }) {
  const [menu, setMenu] = useState(null);
  useEffect(() => {
    apiJson("/api/menu").then((d) => setMenu(d.items ?? []));
  }, []);
  return (
    <PageShell title="メニュー" user={user} onSignOut={onSignOut}>
      {menu ? (
        <ul>
          {menu.map((item) => (
            <li key={item.id}>
              {item.name} ({item.category}) — {item.availability}
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">読み込み中…</p>
      )}
    </PageShell>
  );
}