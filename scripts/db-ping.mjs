#!/usr/bin/env node
import { pingDb } from "../apps/api/src/db/client.mjs";

const result = pingDb();
console.log(JSON.stringify(result, null, 2));
process.exit(result.ok ? 0 : 1);