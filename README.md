# pizza-delivery-target（宅配ピザ walkthrough 題材）

Crewent 開発用の **手動 Target** 題材リポジトリです。本番デプロイ対象ではありません。

- **clone:** `git clone https://github.com/crewent-dev/pizza-delivery-target.git`（Fork 不要）
- **Product slug:** `pizza-delivery`（図書貸出 `book-lending` / `zoe-llc/cli-distribution-canary` とは別 Product）
- **ドメイン:** [`CONTEXT.md`](CONTEXT.md)、設計固定: [`docs/adr/`](docs/adr/)

## ウォークスルーと認可（赤 → 緑）

| フェーズ | 期待 |
|--------|------|
| **赤（baseline）** | 他人の注文・配達が見える、など（過去の初回 commit） |
| **緑（現行 main）** | BR-6 / BR-8〜9 を `apps/api` と `src/pizza-delivery.mjs`（probe）で実装済み。`pnpm test:crewent` が通る |

`BOOK_LENDING_SECURE` のような切替環境変数は付けない。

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

## 規模（30,000 行超）

フランチャイズ規模の題材データを `data/catalog/` に置く（**4,200 件のピザ SKU** + サイド・ドリンク・トッピング・郵便番号エリア）。生成は `pnpm generate:catalog`。メモリに載せる件数は seed 時の環境変数で制御する。

```bash
pnpm generate:catalog          # data/catalog/*.mjs を再生成
PIZZA_INCLUDE_FRANCHISE_CATALOG=1 PIZZA_FRANCHISE_LIMIT=800 pnpm seed
```

API: `GET /api/catalog/franchise/meta`, `GET /api/catalog/franchise/menu?offset=&limit=&q=`。Web: `/catalog/franchise`。

## 業務ルールの実装状況

| ルール | 状態 |
|--------|------|
| BR-1〜4, BR-10〜12, 状態遷移 | 実装済み（`tests/unit/`） |
| BR-5 | 実装済み（注文は snapshot 合計） |
| BR-6 | 実装済み（顧客は自分の注文のみ。probe は本人トークンのみ） |
| BR-7 | 実装済み（`received` のみキャンセル） |
| BR-8, BR-9 | 実装済み（担当・`out_for_delivery` のみ住所表示） |

## この repo で試せる依頼例（続き）

- 店舗ボードで状態遷移と配達員割当の UI を足す
- チェックアウトでトッピング・予約時刻を選べるようにする
- D1 + wrangler で in-memory を置き換える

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
pnpm test:crewent
pnpm test
```

配達員テーマ:

```bash
export CREWENT_PROBE_OWNER_URL=http://127.0.0.1:25392/api/driver/deliveries
export CREWENT_PROBE_OWNER_UI_URL=http://127.0.0.1:25392/driver/deliveries
export CREWENT_PROBE_OWNER_AUTHORIZATION="Bearer walkthrough-driver"
export CREWENT_PROBE_OWNER_COOKIE="session=walkthrough-driver"
export CREWENT_PROBE_OTHER_AUTHORIZATION="Bearer walkthrough-driver2"
export CREWENT_PROBE_OTHER_COOKIE="session=walkthrough-driver2"
```

## Target Source

Crewent Hosted で GitHub App を install し、Product ごとに本リポジトリを Primary に選ぶ。手順の正本は Crewent リポジトリの Target Source Installation 登録 Runbook（モノレポにいる場合は `docs/operations/target-source-installation-registration.md`）。