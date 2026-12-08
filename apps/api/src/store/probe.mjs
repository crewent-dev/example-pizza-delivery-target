import { listDeliveriesForDriver } from "./driver.mjs";
import { listOrdersForCustomer } from "./orders.mjs";

export function probeOrdersPayload(customerEmail) {
  return { orders: listOrdersForCustomer(customerEmail) };
}

export function probeDeliveriesPayload(driverEmail) {
  return { deliveries: listDeliveriesForDriver(driverEmail) };
}