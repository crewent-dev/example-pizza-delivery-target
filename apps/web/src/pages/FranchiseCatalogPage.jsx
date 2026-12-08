import { useEffect, useState } from "react";
import { PageShell } from "../components/PageShell.jsx";
import { apiJson } from "../lib/api.js";

const PAGE_LIMIT = 25;

export function FranchiseCatalogPage({ user, onSignOut }) {
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(null);
  const [offset, setOffset] = useState(0);
  const [q, setQ] = useState("");

  useEffect(() => {
    apiJson("/api/catalog/franchise/meta").then(setMeta);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams({ offset: String(offset), limit: String(PAGE_LIMIT) });
    if (q.trim()) params.set("q", q.trim());
    apiJson(`/api/catalog/franchise/menu?${params}`).then(setPage);
  }, [offset, q]);

  return (
    <PageShell title="フランチャイズカタログ（参照）" user={user} onSignOut={onSignOut}>
      {meta ? (
        <p className="muted">
          ピザ {meta.pizzaTotal} 件 / サイド {meta.sides} / ドリンク {meta.drinks} / トッピング{" "}
          {meta.toppings}
        </p>
      ) : null}
      <form
        className="inline-form"
        onSubmit={(e) => {
          e.preventDefault();
          setOffset(0);
        }}
      >
        <input type="search" placeholder="名前・ID で検索" value={q} onChange={(e) => setQ(e.target.value)} />
        <button type="submit" className="btn">
          検索
        </button>
      </form>
      {page ? (
        <>
          <p className="muted">
            {page.offset + 1}–{Math.min(page.offset + page.limit, page.total)} / {page.total}
          </p>
          <ul>
            {page.items.map((item) => (
              <li key={item.id}>
                {item.name} — {item.availability}（{item.prices?.M ?? item.price}円〜）
              </li>
            ))}
          </ul>
          <div className="nav">
            <button type="button" className="btn" disabled={offset <= 0} onClick={() => setOffset(Math.max(0, offset - PAGE_LIMIT))}>
              前へ
            </button>
            <button
              type="button"
              className="btn"
              disabled={offset + PAGE_LIMIT >= page.total}
              onClick={() => setOffset(offset + PAGE_LIMIT)}
            >
              次へ
            </button>
          </div>
        </>
      ) : (
        <p className="muted">読み込み中…</p>
      )}
    </PageShell>
  );
}