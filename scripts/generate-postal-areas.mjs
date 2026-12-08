#!/usr/bin/env node
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "data", "catalog");
mkdirSync(outDir, { recursive: true });

const lines = [];
lines.push("/** 配達エリア郵便番号（自動生成）。 */");
lines.push("export const FRANCHISE_POSTAL_AREAS = [");

for (let pref = 1; pref <= 47; pref += 1) {
  for (let branch = 0; branch < 35; branch += 1) {
    const zip = String(1000000 + pref * 10000 + branch * 111).slice(0, 7);
    const city = `テスト市${pref}区${branch}町`;
    lines.push(
      `  { postalCode: ${JSON.stringify(zip)}, prefectureCode: ${pref}, label: ${JSON.stringify(city)} },`,
    );
  }
}
lines.push("];");

writeFileSync(join(outDir, "postal-areas.mjs"), `${lines.join("\n")}\n`, "utf8");
console.log(JSON.stringify({ ok: true, entries: 47 * 35 }));