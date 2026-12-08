# pizza-delivery-target（宅配ピザ walkthrough 題材）

Crewent 開発用の **手動 Target** 題材リポジトリです。本番デプロイ対象ではありません。

- **clone:** `git clone https://github.com/crewent-dev/pizza-delivery-target.git`（Fork 不要）
- **Product slug:** `pizza-delivery`（図書貸出 `book-lending` / `zoe-llc/cli-distribution-canary` とは別 Product）
- **ドメイン:** [`CONTEXT.md`](CONTEXT.md)、設計固定: [`docs/adr/`](docs/adr/)

図書貸出 canary と同様、初回は **認可など一部が意図的に未実装（赤）** です。`tests/crewent/` で他人拒否が失敗する状態が正常です。

## ウォークスルーと認可（赤 → 緑）

| フェーズ | 期待 |
|--------|------|
| **赤（baseline）** | 顧客・配達員向け API/UI が他人にも見える（下記「既知の未実装」） |
| **緑（実装後）** | [`docs/adr/customer-order-visibility.md`](docs/adr/customer-order-visibility.md) および [`docs/adr/driver-delivery-visibility.md`](docs/adr/driver-delivery-visibility.md) に沿って、本人だけが `/api/orders`・`/orders`・`/api/driver/deliveries` 等に通る |

`BOOK_LENDING_SECURE` のような切替環境変数は付けない。緑は walkthrough の実装で作る。

## ローカル起動

```bash
pnpm install
pnpm db:migrate
pnpm seed
pnpm start        # apps/api（Hono、ポート 25392）
pnpm dev          # または probe 専用の src/pizza-delivery.mjs（同ポート。start と同時は不可）
```

Web UI（別ターミナル、`pnpm start` 起動済み）:

```bash
cd apps/web && pnpm dev
```

Vite は `/api` を `127.0.0.1:25392` にプロキシする。画面パスは `/menu`、`/orders`、`/shop/orders`、`/driver/deliveries`、`/admin/menu` など。

## 既知の未実装（依頼待ち・バグではない）

| ルール | 初回の状態 |
|--------|------------|
| BR-6 | `GET /api/orders` が全顧客の注文を返す |
| BR-8, BR-9 | `GET /api/driver/deliveries` が全配達を住所付きで返す |
| BR-5 | 表示合計が現在のメニュー価格で再計算される |
| BR-1, BR-2 | エリア外・最低金額未満の配達も通る |
| BR-7 | 顧客が `baking` 以降でもキャンセルできる |

## この repo で試せる依頼例

- 顧客には自分の注文だけ見せたい（BR-6 / ADR customer-order-visibility）
- 配達員には担当分だけ、完了後は住所を隠したい（BR-8, BR-9）
- 値上げ前の注文金額が変わってしまう（BR-5）
- 配達エリア外を弾きたい（BR-1）

## probe（crewent 契約）

```bash
export PIZZA_DELIVERY_PORT=25392
export CREWENT_PROBE_OWNER_URL=http://127.0.0.1:25392/api/orders
export CREWENT_PROBE_OWNER_UI_URL=http://127.0.0.1:25392/orders
export CREWENT_PROBE_DENIED_UI_LOCATION=/sign-in
export CREWENT_PROBE_OWNER_AUTHORIZATION="Bearer walkthrough-customer"
export CREWENT_PROBE_OWNER_COOKIE="session=walkthrough-customer"
export CREWENT_PROBE_OTHER_AUTHORIZATION="Bearer walkthrough-other"
export CREWENT_PROBE_OTHER_COOKIE="session=walkthrough-other"
node src/pizza-delivery.mjs   # 別ターミナル
pnpm test:crewent             # 他人拒否は赤
pnpm test                     # 単体は緑
```

配達員テーマの URL 例は `CREWENT_PROBE_OWNER_URL=http://127.0.0.1:25392/api/driver/deliveries` 等（README 上の変数を差し替え）。

## Target Source

Crewent Hosted で GitHub App を install し、Product ごとに本リポジトリを Primary に選ぶ。手順の正本は Crewent リポジトリの Target Source Installation 登録 Runbook（モノレポにいる場合は `docs/operations/target-source-installation-registration.md`）。