import { DEV_USERS } from "../../../api/src/auth-dev.mjs";
import { useCallback, useState } from "react";
import { apiJson } from "../lib/api.js";

const showDev = import.meta.env.DEV;

export function SignInPage({ onSignedIn }) {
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