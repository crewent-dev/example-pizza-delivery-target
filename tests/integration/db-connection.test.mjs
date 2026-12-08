import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { createApp } from "../../apps/api/src/app.mjs";
import { pingDb, resetDbCache } from "../../apps/api/src/db/client.mjs";
import { runMigrations } from "../../apps/api/src/db/migrate.mjs";

test("runMigrations applies 0001_init and pingDb succeeds", () => {
  const dir = mkdtempSync(join(tmpdir(), "pizza-db-"));
  const dbPath = join(dir, "test.sqlite");
  try {
    const mig = runMigrations(dbPath);
    assert.equal(mig.ok, true);
    assert.ok(mig.applied.includes("0001_init"));
    resetDbCache();
    const ping = pingDb({ path: dbPath });
    assert.equal(ping.ok, true);
    assert.ok((ping.tableCount ?? 0) >= 8);
  } finally {
    resetDbCache();
    rmSync(dir, { recursive: true, force: true });
  }
});

test("GET /api/health reports db connection", async () => {
  const dir = mkdtempSync(join(tmpdir(), "pizza-health-"));
  const dbPath = join(dir, "health.sqlite");
  const prev = process.env.PIZZA_DB_PATH;
  process.env.PIZZA_DB_PATH = dbPath;
  try {
    runMigrations(dbPath);
    resetDbCache();
    const app = createApp();
    const res = await app.request("/api/health");
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.ok, true);
    assert.equal(body.db.ok, true);
    assert.equal(body.db.path, dbPath);
  } finally {
    resetDbCache();
    if (prev === undefined) {
      delete process.env.PIZZA_DB_PATH;
    } else {
      process.env.PIZZA_DB_PATH = prev;
    }
    rmSync(dir, { recursive: true, force: true });
  }
});