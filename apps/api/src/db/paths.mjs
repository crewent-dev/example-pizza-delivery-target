import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const apiDir = join(fileURLToPath(import.meta.url), "../../..");
const repoRoot = join(apiDir, "../..");

/** @returns {string} SQLite ファイルパス（既定はリポジトリ `.local/pizza-delivery.sqlite`） */
export function resolveDbPath() {
  if (process.env.PIZZA_DB_PATH) {
    return process.env.PIZZA_DB_PATH;
  }
  return join(repoRoot, ".local/pizza-delivery.sqlite");
}

export function migrationsDir() {
  return join(apiDir, "migrations");
}