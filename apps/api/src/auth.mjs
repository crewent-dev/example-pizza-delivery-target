import { findDevUserBySession } from "./auth-dev.mjs";

export const CUSTOMER_BEARER = "Bearer walkthrough-customer";
export const OTHER_CUSTOMER_BEARER = "Bearer walkthrough-other";
export const DRIVER_BEARER = "Bearer walkthrough-driver";
export const OTHER_DRIVER_BEARER = "Bearer walkthrough-driver2";

export const CUSTOMER_EMAIL = "customer@pizza-delivery.local";
export const CUSTOMER_SESSION = "walkthrough-customer";
export const OTHER_CUSTOMER_SESSION = "walkthrough-other";
export const DRIVER_SESSION = "walkthrough-driver";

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

/** Crewent probe: 題材の「本人」トークンだけ許可（他人は 403） */
export function isCustomerProbeAuthorizedFromHeaders(authorization, cookieHeader) {
  if (authorization === CUSTOMER_BEARER) return true;
  return getSessionId(cookieHeader) === CUSTOMER_SESSION;
}

export function isCustomerProbeAuthorized(c) {
  return isCustomerProbeAuthorizedFromHeaders(
    c.req.header("authorization"),
    c.req.header("cookie"),
  );
}

/** probe UI: 本人 cookie のみ（他人は /sign-in へ） */
export function isCustomerProbeUiSession(cookieHeader) {
  return getSessionId(cookieHeader) === CUSTOMER_SESSION;
}

export function isDriverProbeAuthorizedFromHeaders(authorization, cookieHeader) {
  if (authorization === DRIVER_BEARER) return true;
  return getSessionId(cookieHeader) === DRIVER_SESSION;
}

export function isDriverProbeAuthorized(c) {
  return isDriverProbeAuthorizedFromHeaders(
    c.req.header("authorization"),
    c.req.header("cookie"),
  );
}

export function isDriverProbeUiSession(cookieHeader) {
  return getSessionId(cookieHeader) === DRIVER_SESSION;
}

/** walkthrough 用 Bearer（`Bearer walkthrough-*`）が付いているか */
export function isWalkthroughBearer(authorization) {
  return Boolean(authorization?.startsWith("Bearer walkthrough-"));
}

/**
 * GET /api/orders: Bearer walkthrough は probe と同じ（本人のみ）。cookie サインインは顧客ごと。
 * @param {import("hono").Context} c
 */
export function customerEmailForOrdersList(c) {
  const authorization = c.req.header("authorization");
  if (isWalkthroughBearer(authorization)) {
    if (!isCustomerProbeAuthorizedFromHeaders(authorization, c.req.header("cookie"))) {
      return { response: c.json({ error: "forbidden" }, 403) };
    }
    return { email: CUSTOMER_EMAIL };
  }
  const customerId = customerIdForRequest(c);
  if (!customerId) return { response: c.json({ error: "forbidden" }, 403) };
  return { email: customerId };
}

/** 本番相当: サインイン済み顧客のメール */
export function customerIdForRequest(c) {
  const user = getSessionUser(c);
  if (user?.role === "customer") return user.email;
  if (c.req.header("authorization") === CUSTOMER_BEARER) return CUSTOMER_EMAIL;
  if (getSessionId(c.req.header("cookie")) === CUSTOMER_SESSION) return CUSTOMER_EMAIL;
  if (
    c.req.header("authorization") === OTHER_CUSTOMER_BEARER ||
    getSessionId(c.req.header("cookie")) === OTHER_CUSTOMER_SESSION
  ) {
    return "customer2@pizza-delivery.local";
  }
  return null;
}

export function driverEmailForRequest(c) {
  const user = getSessionUser(c);
  if (user?.role === "driver") return user.email;
  if (c.req.header("authorization") === DRIVER_BEARER) {
    return "driver@pizza-delivery.local";
  }
  if (getSessionId(c.req.header("cookie")) === DRIVER_SESSION) {
    return "driver@pizza-delivery.local";
  }
  return null;
}

/** サインイン cookie または walkthrough Bearer の顧客 */
export function requireCustomer(c) {
  const user = getSessionUser(c);
  if (user?.role === "customer") {
    return { user, email: user.email };
  }
  const email = customerIdForRequest(c);
  if (email) {
    return { user: { role: "customer", email, roleLabel: "顧客" }, email };
  }
  return { response: c.json({ error: "forbidden" }, 403) };
}

/** サインイン cookie または walkthrough Bearer の配達員 */
export function requireDriver(c) {
  const user = getSessionUser(c);
  if (user?.role === "driver") {
    return { user, email: user.email };
  }
  const email = driverEmailForRequest(c);
  if (email) {
    return { user: { role: "driver", email, roleLabel: "配達員" }, email };
  }
  return { response: c.json({ error: "forbidden" }, 403) };
}
