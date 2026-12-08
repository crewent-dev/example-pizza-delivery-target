import { findDevUserBySession } from "./auth-dev.mjs";

export const CUSTOMER_BEARER = "Bearer walkthrough-customer";
export const OTHER_CUSTOMER_BEARER = "Bearer walkthrough-other";
export const DRIVER_BEARER = "Bearer walkthrough-driver";
export const OTHER_DRIVER_BEARER = "Bearer walkthrough-driver2";

export const CUSTOMER_EMAIL = "customer@pizza-delivery.local";

export function getSessionId(cookieHeader) {
  if (!cookieHeader) return null;
  const match = cookieHeader.match(/(?:^|;\s*)session=([^;]+)/);
  return match?.[1] ?? null;
}

export function sessionCookie(sessionId) {
  return `session=${sessionId}; Path=/; HttpOnly; SameSite=Lax`;
}

export const clearSessionCookie = "session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0";

/** @param {import("hono").Context} c */
export function getSessionUser(c) {
  return findDevUserBySession(getSessionId(c.req.header("cookie")));
}

/**
 * @param {import("hono").Context} c
 * @param {string[]} roles
 */
export function requireSessionRoles(c, roles) {
  const user = getSessionUser(c);
  if (!user || !roles.includes(user.role)) {
    return { response: c.json({ error: "forbidden" }, 403) };
  }
  return { user };
}

/** 顧客認証（probe）。初回 BR-6 未実装のため一覧フィルタには未使用 */
export function isCustomerAuthorized(c) {
  if (c.req.header("authorization") === CUSTOMER_BEARER) return true;
  return getSessionId(c.req.header("cookie")) === "walkthrough-customer";
}

export function customerIdForRequest(c) {
  const user = getSessionUser(c);
  if (user?.role === "customer") return user.email;
  if (c.req.header("authorization") === CUSTOMER_BEARER) return CUSTOMER_EMAIL;
  return null;
}