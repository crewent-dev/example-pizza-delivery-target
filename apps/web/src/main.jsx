import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";

function App() {
  const [menu, setMenu] = useState([]);
  useEffect(() => {
    fetch("/api/menu")
      .then((r) => r.json())
      .then((d) => setMenu(d.items ?? []));
  }, []);
  return (
    <main style={{ fontFamily: "system-ui", padding: 16 }}>
      <h1>宅配ピザ（開発）</h1>
      <p>
        <a href="/orders">注文一覧</a> · <a href="/sign-in">サインイン</a>
      </p>
      <h2>メニュー</h2>
      <ul>
        {menu.map((item) => (
          <li key={item.id}>
            {item.name} ({item.category}) — {item.availability}
          </li>
        ))}
      </ul>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);