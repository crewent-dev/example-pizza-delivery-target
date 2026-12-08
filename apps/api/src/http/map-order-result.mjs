/**
 * @param {import("hono").Context} c
 * @param {{ error?: string, order?: object }} result
 */
export function respondCancelOrder(c, result) {
  if (result.error === "not_found") return c.json({ error: result.error }, 404);
  if (result.error === "forbidden") return c.json({ error: result.error }, 403);
  if (result.error === "not_cancellable") return c.json({ error: result.error }, 409);
  return c.json({ order: result.order });
}

/**
 * @param {import("hono").Context} c
 * @param {{ error?: string, order?: object }} result
 */
export function respondCustomerOrder(c, result) {
  if (result.error === "not_found") return c.json({ error: "not_found" }, 404);
  if (result.error === "forbidden") return c.json({ error: "forbidden" }, 403);
  return c.json({ order: result.order });
}