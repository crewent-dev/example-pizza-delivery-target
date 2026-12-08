#!/usr/bin/env node
/**
 * フランチャイズ規模のメニューカタログを生成する（walkthrough 題材のデータ量確保）。
 * 実行: node scripts/generate-franchise-catalog.mjs
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "data", "catalog");

const BASE_NAMES = [
  "マルゲリータ",
  "ペパロニ",
  "クアトロフォルマッジ",
  "照り焼きチキン",
  "ジェノベーゼ",
  "海老とトマト",
  "ミート爆盛り",
  "ツナマヨ",
  "バジルソーセージ",
  "ゴルゴンゾーラハニー",
  "野菜たっぷり",
  "ボロネーゼ",
  "アラビアータ風",
  "スモークサーモン",
  "チーズクラスト",
];

const REGIONS = ["東京", "横浜", "大阪", "名古屋", "福岡", "札幌", "那覇", "金沢"];
const SEASONS = ["春", "夏", "秋", "冬"];

function pizzaPrices(base) {
  return { S: base, M: Math.round(base * 1.33), L: Math.round(base * 1.66) };
}

mkdirSync(outDir, { recursive: true });

const lines = [];
lines.push("/** 自動生成カタログ（scripts/generate-franchise-catalog.mjs）。手編集しない。 */");
lines.push("/** @type {import('../../apps/api/src/types/catalog.js').CatalogMenuItem[]} */");
lines.push("export const FRANCHISE_MENU_ITEMS = [");

const itemCount = 5200;
for (let i = 0; i < itemCount; i += 1) {
  const baseName = BASE_NAMES[i % BASE_NAMES.length];
  const region = REGIONS[Math.floor(i / BASE_NAMES.length) % REGIONS.length];
  const season = SEASONS[Math.floor(i / (BASE_NAMES.length * REGIONS.length)) % SEASONS.length];
  const variant = Math.floor(i / (BASE_NAMES.length * REGIONS.length * SEASONS.length));
  const name = `${region}・${season}・${baseName} #${variant + 1}`;
  const id = `fr-pizza-${String(i + 1).padStart(5, "0")}`;
  const base = 850 + (i % 17) * 50;
  const prices = pizzaPrices(base);
  const availability = i % 97 === 0 ? "retired" : i % 13 === 0 ? "sold_out" : "on_sale";
  lines.push("  {");
  lines.push(`    id: ${JSON.stringify(id)},`);
  lines.push(`    name: ${JSON.stringify(name)},`);
  lines.push(`    category: "pizza",`);
  lines.push(`    availability: ${JSON.stringify(availability)},`);
  lines.push(`    prices: { S: ${prices.S}, M: ${prices.M}, L: ${prices.L} },`);
  lines.push(`    regionCode: ${JSON.stringify(region)},`);
  lines.push(`    seasonTag: ${JSON.stringify(season)},`);
  lines.push(`    sku: ${JSON.stringify(`CPZ-${region}-${season}-${i + 1}`)},`);
  lines.push("  },");
}
lines.push("];");
lines.push("");
lines.push("export const FRANCHISE_SIDE_ITEMS = [");
for (let i = 0; i < 320; i += 1) {
  const id = `fr-side-${String(i + 1).padStart(4, "0")}`;
  const name = `サイドメニュー ${REGIONS[i % REGIONS.length]} 店限定 #${i + 1}`;
  lines.push(
    `  { id: ${JSON.stringify(id)}, name: ${JSON.stringify(name)}, category: "side", availability: "on_sale", price: ${350 + (i % 8) * 30} },`,
  );
}
lines.push("];");
lines.push("");
lines.push("export const FRANCHISE_DRINK_ITEMS = [");
for (let i = 0; i < 180; i += 1) {
  const id = `fr-drink-${String(i + 1).padStart(4, "0")}`;
  const name = `ドリンク ${i % 2 === 0 ? "炭酸" : "ジュース"} 系 #${i + 1}`;
  lines.push(
    `  { id: ${JSON.stringify(id)}, name: ${JSON.stringify(name)}, category: "drink", availability: "on_sale", price: ${180 + (i % 5) * 20} },`,
  );
}
lines.push("];");
lines.push("");
lines.push("export const FRANCHISE_TOPPINGS = [");
for (let i = 0; i < 260; i += 1) {
  const id = `fr-top-${String(i + 1).padStart(4, "0")}`;
  const name = `トッピング ${BASE_NAMES[i % BASE_NAMES.length]} 風 #${i + 1}`;
  const availability = i % 29 === 0 ? "sold_out" : "on_sale";
  lines.push(
    `  { id: ${JSON.stringify(id)}, name: ${JSON.stringify(name)}, extraPrice: ${80 + (i % 12) * 25}, availability: ${JSON.stringify(availability)} },`,
  );
}
lines.push("];");
lines.push("");
lines.push(`export const FRANCHISE_CATALOG_META = { generatedItemCount: ${itemCount}, version: "2" };`);

const outPath = join(outDir, "franchise-menu.mjs");
const content = `${lines.join("\n")}\n`;
writeFileSync(outPath, content, "utf8");

const mod = await import(`${outPath}?t=${Date.now()}`);
if (mod.FRANCHISE_MENU_ITEMS.length !== itemCount) {
  throw new Error(`expected ${itemCount} pizzas, got ${mod.FRANCHISE_MENU_ITEMS.length}`);
}
if (mod.FRANCHISE_CATALOG_META.generatedItemCount !== itemCount) {
  throw new Error("FRANCHISE_CATALOG_META.generatedItemCount mismatch");
}
if (mod.FRANCHISE_MENU_ITEMS.at(-1)?.id !== `fr-pizza-${String(itemCount).padStart(5, "0")}`) {
  throw new Error("last pizza id mismatch");
}

console.log(
  JSON.stringify({
    ok: true,
    path: outPath,
    lines: content.split("\n").length,
    pizzaCount: itemCount,
  }),
);