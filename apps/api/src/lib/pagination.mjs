/**
 * @template T
 * @param {T[]} items
 * @param {{ offset?: number, limit?: number, q?: string, match?: (item: T, q: string) => boolean }} query
 */
export function paginateItems(items, query = {}) {
  const offset = Math.max(0, query.offset ?? 0);
  const limit = Math.min(Math.max(1, query.limit ?? 50), 200);
  const q = (query.q ?? "").trim().toLowerCase();
  let list = items;
  if (q && query.match) {
    list = items.filter((item) => query.match(item, q));
  }
  return {
    items: list.slice(offset, offset + limit),
    offset,
    limit,
    total: list.length,
  };
}