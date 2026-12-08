#!/usr/bin/env node
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DEV_USERS } from "../apps/api/src/auth-dev.mjs";
import { resetSeedData } from "../apps/api/src/store.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
resetSeedData();

const accounts = DEV_USERS.map((u) => ({
  role: u.role,
  email: u.email,
  password: u.password,
}));

writeFileSync(join(root, ".local-dev-accounts.json"), JSON.stringify({ accounts }, null, 2));
console.log(JSON.stringify({ ok: true, roles: [...new Set(accounts.map((a) => a.role))] }));