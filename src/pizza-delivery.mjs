import { createServer } from "node:http";
import {
  CUSTOMER_EMAIL,
  isCustomerProbeAuthorizedFromHeaders,
  isCustomerProbeUiSession,
  isDriverProbeAuthorizedFromHeaders,
  isDriverProbeUiSession,
} from "../apps/api/src/auth.mjs";
import { probeDeliveriesPayload, probeOrdersPayload } from "../apps/api/src/store.mjs";

const port = Number(process.env.PIZZA_DELIVERY_PORT ?? "25392");
const DRIVER_EMAIL = "driver@pizza-delivery.local";

function deny(response, status = 403) {
  response.writeHead(status);
  response.end();
}

const server = createServer((request, response) => {
  const url = new URL(request.url ?? "/", `http://${request.headers.host}`);
  const authorization = request.headers.authorization;
  const cookie = request.headers.cookie;

  if (url.pathname === "/api/orders") {
    if (!isCustomerProbeAuthorizedFromHeaders(authorization, cookie)) {
      deny(response, 403);
      return;
    }
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify(probeOrdersPayload(CUSTOMER_EMAIL)));
    return;
  }
  if (url.pathname === "/api/driver/deliveries") {
    if (!isDriverProbeAuthorizedFromHeaders(authorization, cookie)) {
      deny(response, 403);
      return;
    }
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify(probeDeliveriesPayload(DRIVER_EMAIL)));
    return;
  }
  if (url.pathname === "/orders") {
    if (!isCustomerProbeUiSession(cookie)) {
      response.writeHead(302, { location: "/sign-in" });
      response.end();
      return;
    }
    response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    response.end("<h1>注文一覧</h1>");
    return;
  }
  if (url.pathname === "/driver/deliveries") {
    if (!isDriverProbeUiSession(cookie)) {
      response.writeHead(302, { location: "/sign-in" });
      response.end();
      return;
    }
    response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    response.end("<h1>配達一覧</h1>");
    return;
  }
  if (url.pathname === "/sign-in") {
    response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    response.end("<h1>サインイン</h1>");
    return;
  }
  response.writeHead(404);
  response.end();
});

server.listen(port, "127.0.0.1", () => {
  process.send?.({
    port: server.address().port,
    type: "crewent-pizza-delivery-listening",
  });
});