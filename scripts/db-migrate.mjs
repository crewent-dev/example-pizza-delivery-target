#!/usr/bin/env node
import { runMigrations } from "../apps/api/src/db/migrate.mjs";
import { resolveDbPath } from "../apps/api/src/db/paths.mjs";

const result = runMigrations(resolveDbPath());
console.log(JSON.stringify(result, null, 2));