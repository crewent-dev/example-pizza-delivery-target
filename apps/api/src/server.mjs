import { serve } from "@hono/node-server";
import { createApp } from "./app.mjs";

const app = createApp();
const port = Number(process.env.PIZZA_DELIVERY_PORT ?? process.env.PORT ?? "25392");

serve({ fetch: app.fetch, port, hostname: "127.0.0.1" }, () => {
  process.send?.({ port, type: "crewent-pizza-delivery-listening" });
});