import { createServer } from "node:http";
import { handleProbeHttpRequest } from "../apps/api/src/probe/http-handlers.mjs";

const port = Number(process.env.PIZZA_DELIVERY_PORT ?? "25392");

const server = createServer((request, response) => {
  if (handleProbeHttpRequest(request, response)) return;
  response.writeHead(404);
  response.end();
});

server.listen(port, "127.0.0.1", () => {
  process.send?.({
    port: server.address().port,
    type: "crewent-pizza-delivery-listening",
  });
});