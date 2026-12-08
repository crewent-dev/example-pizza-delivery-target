import { authenticateDevUser } from "../auth-dev.mjs";
import { clearSessionCookie, getSessionUser, sessionCookie } from "../auth.mjs";
import { signInSchema } from "../schemas/auth.mjs";

/** @param {import("hono").Hono} app */
export function registerAuthRoutes(app) {
  app.get("/api/session", (c) => {
    const user = getSessionUser(c);
    if (!user) return c.json({ user: null });
    return c.json({ user: { role: user.role, email: user.email, roleLabel: user.roleLabel } });
  });

  app.post("/api/sign-in", async (c) => {
    const body = signInSchema.parse(await c.req.json());
    const account = authenticateDevUser(body.email, body.password);
    if (!account) return c.json({ error: "invalid_credentials" }, 401);
    return c.json(
      { user: { role: account.role, email: account.email, roleLabel: account.roleLabel } },
      200,
      { "Set-Cookie": sessionCookie(account.session) },
    );
  });

  app.post("/api/sign-out", (c) => c.json({ ok: true }, 200, { "Set-Cookie": clearSessionCookie }));
}