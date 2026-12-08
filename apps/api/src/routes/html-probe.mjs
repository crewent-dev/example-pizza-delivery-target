import { DEV_USERS } from "../auth-dev.mjs";
import { isCustomerProbeUiSession, isDriverProbeUiSession } from "../auth.mjs";

/** @param {import("hono").Hono} app */
export function registerHtmlProbeRoutes(app) {
  app.get("/orders", (c) => {
    if (!isCustomerProbeUiSession(c.req.header("cookie"))) {
      return c.redirect("/sign-in");
    }
    return c.html("<h1>注文一覧</h1><p>顧客向け UI</p>");
  });

  app.get("/driver/deliveries", (c) => {
    if (!isDriverProbeUiSession(c.req.header("cookie"))) {
      return c.redirect("/sign-in");
    }
    return c.html("<h1>配達一覧</h1>");
  });

  app.get("/sign-in", (c) => {
    const rows = DEV_USERS.map((u) => `<li>${u.roleLabel}: ${u.email}</li>`).join("");
    return c.html(`<h1>サインイン</h1><ul>${rows}</ul><p>パスワードは seed 実行結果を参照</p>`);
  });
}