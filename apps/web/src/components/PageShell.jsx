export function PageShell({ title, user, onSignOut, children }) {
  return (
    <div className="page">
      <header className="page-header">
        <h1>{title}</h1>
        {user ? (
          <button type="button" className="btn" onClick={onSignOut}>
            サインアウト
          </button>
        ) : null}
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