import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { migrationsDir } from "./paths.mjs";

function ensureSchemaMigrationsTable(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

function listMigrationFiles() {
  return readdirSync(migrationsDir())
    .filter((name) => name.endsWith(".sql"))
    .sort();
}

/**
 * @param {string} dbPath
 * @returns {{ ok: true; path: string; applied: string[]; skipped: string[]; mode: "sqlite" }}
 */
export function runMigrations(dbPath) {
  mkdirSync(dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  ensureSchemaMigrationsTable(db);

  const applied = [];
  const skipped = [];
  const insert = db.prepare("INSERT INTO schema_migrations (id) VALUES (?)");
  const has = db.prepare("SELECT 1 AS x FROM schema_migrations WHERE id = ?");

  for (const file of listMigrationFiles()) {
    const id = file.replace(/\.sql$/, "");
    if (has.get(id)) {
      skipped.push(id);
      continue;
    }
    const sql = readFileSync(join(migrationsDir(), file), "utf8");
    db.exec(sql);
    insert.run(id);
    applied.push(id);
  }

  return { ok: true, path: dbPath, applied, skipped, mode: "sqlite" };
}