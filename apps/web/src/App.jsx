import { useEffect, useState } from "react";
import { PageShell } from "./components/PageShell.jsx";
import { AdminMenuPage } from "./pages/AdminMenuPage.jsx";
import { AdminStorePage } from "./pages/AdminStorePage.jsx";
import { CheckoutPage } from "./pages/CheckoutPage.jsx";
import { DriverDeliveriesPage } from "./pages/DriverDeliveriesPage.jsx";
import { FranchiseCatalogPage } from "./pages/FranchiseCatalogPage.jsx";
import { MenuPage } from "./pages/MenuPage.jsx";
import { OrdersPage } from "./pages/OrdersPage.jsx";
import { ShopOrdersPage } from "./pages/ShopOrdersPage.jsx";
import { SignInPage } from "./pages/SignInPage.jsx";

function RouteContent({ path, user, onSignedIn, onSignOut }) {
  if (path === "/sign-in") return <SignInPage onSignedIn={onSignedIn} />;
  if (path === "/menu" || path === "/") return <MenuPage user={user} onSignOut={onSignOut} />;
  if (path === "/catalog/franchise") return <FranchiseCatalogPage user={user} onSignOut={onSignOut} />;
  if (!user) return <SignInPage onSignedIn={onSignedIn} />;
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

export function App() {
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