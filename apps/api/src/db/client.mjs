import { existsSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { resolveDbPath } from "./paths.mjs";

/** @type {{ path: string; db: DatabaseSync } | undefined} */
let cached;

export function resetDbCache() {
  cached = undefined;
}

/**
 * @param {{ path?: string }} [options]
 * @returns {DatabaseSync}
 */
export function getDb(options = {}) {
  const path = options.path ?? resolveDbPath();
  if (!existsSync(path)) {
    throw new Error(`Database file not found: ${path}. Run pnpm db:migrate first.`);
  }
  if (!cached || cached.path !== path) {
    cached = { path, db: new DatabaseSync(path) };
  }
  return cached.db;
}

/**
 * @param {{ path?: string }} [options]
 * @returns {{ ok: boolean; path: string; tableCount?: number; reason?: string }}
 */
export function pingDb(options = {}) {
  const path = options.path ?? resolveDbPath();
  if (!existsSync(path)) {
    return { ok: false, path, reason: "missing_file" };
  }
  try {
    const db = getDb({ path });
    const row = db.prepare("SELECT 1 AS ok").get();
    const tables = db
      .prepare("SELECT COUNT(*) AS c FROM sqlite_master WHERE type = 'table'")
      .get();
    return {
      ok: row?.ok === 1,
      path,
      tableCount: tables?.c ?? 0,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { ok: false, path, reason: message };
  }
}