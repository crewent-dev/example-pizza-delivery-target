import {
  CUSTOMER_EMAIL,
  isCustomerProbeAuthorizedFromHeaders,
  isCustomerProbeUiSession,
  isDriverProbeAuthorizedFromHeaders,
  isDriverProbeUiSession,
} from "../auth.mjs";
import { probeDeliveriesPayload, probeOrdersPayload } from "../store.mjs";

const DRIVER_EMAIL = "driver@pizza-delivery.local";

/**
 * @param {import("node:http").IncomingMessage} request
 * @param {import("node:http").ServerResponse} response
 * @returns {boolean} handled
 */
export function handleProbeHttpRequest(request, response) {
  const url = new URL(request.url ?? "/", `http://${request.headers.host}`);
  const authorization = request.headers.authorization;
  const cookie = request.headers.cookie;

  if (url.pathname === "/api/orders") {
    if (!isCustomerProbeAuthorizedFromHeaders(authorization, cookie)) {
      response.writeHead(403);
      response.end();
      return true;
    }
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify(probeOrdersPayload(CUSTOMER_EMAIL)));
    return true;
  }

  if (url.pathname === "/api/driver/deliveries") {
    if (!isDriverProbeAuthorizedFromHeaders(authorization, cookie)) {
      response.writeHead(403);
      response.end();
      return true;
    }
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify(probeDeliveriesPayload(DRIVER_EMAIL)));
    return true;
  }

  if (url.pathname === "/orders") {
    if (!isCustomerProbeUiSession(cookie)) {
      response.writeHead(302, { location: "/sign-in" });
      response.end();
      return true;
    }
    response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    response.end("<h1>注文一覧</h1>");
    return true;
  }

  if (url.pathname === "/driver/deliveries") {
    if (!isDriverProbeUiSession(cookie)) {
      response.writeHead(302, { location: "/sign-in" });
      response.end();
      return true;
    }
    response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    response.end("<h1>配達一覧</h1>");
    return true;
  }

  if (url.pathname === "/sign-in") {
    response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    response.end("<h1>サインイン</h1>");
    return true;
  }

  return false;
}