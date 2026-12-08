import assert from "node:assert/strict";
import test from "node:test";
import { paginateItems } from "../../apps/api/src/lib/pagination.mjs";

const sample = [
  { id: "a", name: "Alpha" },
  { id: "b", name: "Beta" },
  { id: "c", name: "Gamma" },
  { id: "d", name: "Delta" },
];

test("paginateItems slices with offset and limit", () => {
  const page = paginateItems(sample, { offset: 1, limit: 2 });
  assert.deepEqual(
    page.items.map((i) => i.id),
    ["b", "c"],
  );
  assert.equal(page.total, 4);
  assert.equal(page.offset, 1);
  assert.equal(page.limit, 2);
});

test("paginateItems filters with match when q is set", () => {
  const page = paginateItems(sample, {
    offset: 0,
    limit: 10,
    q: "alp",
    match: (item, q) => item.name.toLowerCase().includes(q),
  });
  assert.deepEqual(
    page.items.map((i) => i.id),
    ["a"],
  );
  assert.equal(page.total, 1);
});

test("paginateItems caps limit at 200", () => {
  const big = Array.from({ length: 300 }, (_, i) => ({ id: String(i) }));
  const page = paginateItems(big, { offset: 0, limit: 500 });
  assert.equal(page.items.length, 200);
  assert.equal(page.limit, 200);
});