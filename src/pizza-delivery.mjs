import { createServer } from "node:http";
import { probeDeliveriesPayload, probeOrdersPayload } from "../apps/api/src/store.mjs";

const port = Number(process.env.PIZZA_DELIVERY_PORT ?? "25392");

const server = createServer((request, response) => {
  const url = new URL(request.url ?? "/", `http://${request.headers.host}`);
  if (url.pathname === "/api/orders") {
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify(probeOrdersPayload()));
    return;
  }
  if (url.pathname === "/api/driver/deliveries") {
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify(probeDeliveriesPayload()));
    return;
  }
  if (url.pathname === "/orders") {
    response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    response.end("<h1>注文一覧</h1>");
    return;
  }
  if (url.pathname === "/driver/deliveries") {
    response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    response.end("<h1>配達一覧</h1>");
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