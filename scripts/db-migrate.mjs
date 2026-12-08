#!/usr/bin/env node
console.log(
  JSON.stringify({
    ok: true,
    mode: "in-memory",
    note: "apps/api/migrations/0001_init.sql は D1 移行用の参照スキーマ。初回実装は store.mjs のメモリ上データを使用する。",
  }),
);