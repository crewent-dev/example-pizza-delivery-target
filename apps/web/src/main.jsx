import "./styles.css";
import { DEV_USERS } from "../../api/src/auth-dev.mjs";
import { createRoot } from "react-dom/client";
import { useCallback, useEffect, useState } from "react";

const showDev = import.meta.env.DEV;

async function apiJson(path, options = {}) {
  const response = await fetch(path, { credentials: "include", ...options });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      data?.error === "invalid_credentials"
        ? "メールまたはパスワードが正しくありません。"
        : (data?.error ?? "リクエストに失敗しました。");
    const err = new Error(message);
    err.status = response.status;
    err.code = data?.error;
    throw err;
  }
  return data;
}

function PageShell({ title, user, onSignOut, children }) {
  return (
    <div className="page">
      <header className="page-header">
        <h1>{title}</h1>
        <button type="button" className="btn" onClick={onSignOut}>
          サインアウト
        </button>
      </header>
      {user ? (
        <p className="muted">
          {user.roleLabel}（{user.email}）
        </p>
      ) : null}
      <nav className="nav">
        <a href="/menu">メニュー</a>
        <a href="/catalog/franchise">フランチャイズカタログ</a>
        <a href="/sign-in">サインイン</a>
        {user?.role === "customer" ? (
          <>
            <a href="/checkout">注文</a>
            <a href="/orders">注文一覧</a>
          </>
        ) : null}
        {user?.role === "shop" ? <a href="/shop/orders">店舗ボード</a> : null}
        {user?.role === "driver" ? <a href="/driver/deliveries">配達</a> : null}
        {user?.role === "admin" ? (
          <>
            <a href="/admin/menu">メニュー管理</a>
            <a href="/admin/store">店舗設定</a>
          </>
        ) : null}
      </nav>
      {children}
    </div>
  );
}

function SignInPage({ onSignedIn }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const signIn = useCallback(
    async (nextEmail, nextPassword) => {
      setError("");
      setPending(true);
      try {
        const data = await apiJson("/api/sign-in", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ email: nextEmail, password: nextPassword }),
        });
        onSignedIn(data.user);
      } catch (e) {
        setError(e.message);
      } finally {
        setPending(false);
      }
    },
    [onSignedIn],
  );

  return (
    <div className="page">
      <h1>サインイン</h1>
      <nav className="nav">
        <a href="/menu">メニュー</a>
      </nav>
      <form className="sign-in-form" onSubmit={(e) => (e.preventDefault(), signIn(email.trim(), password))}>
        <label>
          メール
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          パスワード
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error ? <p className="form-error">{error}</p> : null}
        <button type="submit" className="btn primary" disabled={pending}>
          サインイン
        </button>
      </form>
      {showDev ? (
        <>
          <h2 className="subheading">開発用アカウント</h2>
          <p className="muted">パスワードは `pnpm seed` 後の表と同じ（リポジトリには含めない運用）。</p>
          <table className="cred-table">
            <thead>
              <tr>
                <th>役割</th>
                <th>メール</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {DEV_USERS.map((account) => (
                <tr key={account.email}>
                  <td>{account.roleLabel}</td>
                  <td>{account.email}</td>
                  <td>
                    <button
                      type="button"
                      className="btn"
                      disabled={pending}
                      onClick={() => signIn(account.email, account.password)}
                    >
                      サインイン
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : null}
    </div>
  );
}

function FranchiseCatalogPage({ user, onSignOut }) {
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(null);
  const [offset, setOffset] = useState(0);
  const [q, setQ] = useState("");
  const limit = 25;

  useEffect(() => {
    apiJson("/api/catalog/franchise/meta").then(setMeta);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams({ offset: String(offset), limit: String(limit) });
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
        <input
          type="search"
          placeholder="名前・ID で検索"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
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
            <button
              type="button"
              className="btn"
              disabled={offset <= 0}
              onClick={() => setOffset(Math.max(0, offset - limit))}
            >
              前へ
            </button>
            <button
              type="button"
              className="btn"
              disabled={offset + limit >= page.total}
              onClick={() => setOffset(offset + limit)}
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

function MenuPage({ user, onSignOut }) {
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

function OrdersPage({ user, onSignOut }) {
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

function CheckoutPage({ user, onSignOut }) {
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

function ShopOrdersPage({ user, onSignOut }) {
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

function DriverDeliveriesPage({ user, onSignOut }) {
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

function AdminMenuPage({ user, onSignOut }) {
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

function AdminStorePage({ user, onSignOut }) {
  const [store, setStore] = useState(null);
  useEffect(() => {
    apiJson("/api/store").then(setStore);
  }, []);
  return (
    <PageShell title="店舗設定" user={user} onSignOut={onSignOut}>
      {store ? (
        <ul>
          <li>営業: {store.openHour}:00 — {store.closeHour}:00</li>
          <li>最低注文: {store.minimumOrder} 円</li>
          <li>配達エリア: {store.deliveryAreas?.join(", ")}</li>
        </ul>
      ) : (
        <p className="muted">読み込み中…</p>
      )}
    </PageShell>
  );
}

function RouteContent({ path, user, onSignedIn, onSignOut }) {
  if (path === "/sign-in") {
    return <SignInPage onSignedIn={onSignedIn} />;
  }
  if (path === "/menu" || path === "/") {
    return <MenuPage user={user} onSignOut={onSignOut} />;
  }
  if (path === "/catalog/franchise") {
    return <FranchiseCatalogPage user={user} onSignOut={onSignOut} />;
  }
  if (!user) {
    return <SignInPage onSignedIn={onSignedIn} />;
  }
  if (path === "/orders") return <OrdersPage user={user} onSignOut={onSignOut} />;
  if (path === "/checkout") return <CheckoutPage user={user} onSignOut={onSignOut} />;
  if (path === "/shop/orders") return <ShopOrdersPage user={user} onSignOut={onSignOut} />;
  if (path === "/driver/deliveries") return <DriverDeliveriesPage user={user} onSignOut={onSignOut} />;
  if (path === "/admin/menu") return <AdminMenuPage user={user} onSignOut={onSignOut} />;
  if (path === "/admin/store") return <AdminStorePage user={user} onSignOut={onSignOut} />;
  return (
    <PageShell title="不明なパス" user={user} onSignOut={onSignOut}>
      <p className="muted">{path} は定義されていません。</p>
    </PageShell>
  );
}

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const response = await fetch("/api/session", { credentials: "include" });
      if (cancelled) return;
      const data = await response.json();
      setUser(data.user ?? null);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [path]);

  async function signOut() {
    await fetch("/api/sign-out", { method: "POST", credentials: "include" });
    setUser(null);
  }

  if (loading) {
    return (
      <div className="page">
        <p className="muted">読み込み中…</p>
      </div>
    );
  }

  return <RouteContent path={path} user={user} onSignedIn={setUser} onSignOut={signOut} />;
}

createRoot(document.getElementById("root")).render(<App />);