export async function apiJson(path, options = {}) {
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