# 宅配ピザ（Crewent Pizza 本店）— 用語・ルール

## 役割と seed 利用者

| 役割 | メール |
|------|--------|
| 管理者 | `admin@pizza-delivery.local` |
| 店舗スタッフ | `shop@pizza-delivery.local` |
| 配達員 | `driver@pizza-delivery.local` |
| 配達員2 | `driver2@pizza-delivery.local` |
| 顧客 | `customer@pizza-delivery.local` |
| 顧客2 | `customer2@pizza-delivery.local` |

パスワードはリポジトリに含めない。`pnpm seed` 後の `.local-dev-accounts.json` を参照。

## 用語

| 用語 | 意味 |
|------|------|
| 店舗 | 調理と受渡しの単位。営業時間・配達エリア・最低注文金額・配達料を持つ |
| 配達エリア | 配達を受け付ける郵便番号の一覧 |
| メニュー項目 | 注文可能な商品（`pizza` / `side` / `drink`） |
| 販売状態 | `on_sale` / `sold_out` / `retired` |
| トッピング | ピザへの追加具材（サイド・ドリンクには付けられない） |
| 受け渡し方法 | `delivery`（配達）または `pickup`（店舗受取） |
| 支払方法 | `card`（事前決済）または `cash_on_delivery`（代引き・配達のみ） |
| 配達料 | 配達時に加算。既定 300 円（BR-3） |
| 予約時刻 | `asap` または ISO 時刻。いずれも営業時間内であること（BR-11） |
| 注文（Order） | 顧客が確定した購入記録 |
| 注文状態 | `received` → `accepted` → `baking` → `ready` → `out_for_delivery` or `picked_up` → `delivered`（図は [README](README.md#注文状態)） |
| 配達 | 配達員への割当と `out_for_delivery` 中の住所表示 |
| 店舗の品切れ切替 | 店舗スタッフが `on_sale` ↔ `sold_out`（BR-4） |
| 管理者の販売終了 | 管理者がメニューを `retired`（BR-4） |

## 業務ルール（BR）

| 番号 | ルール |
|------|--------|
| BR-1 | 配達エリア外は `delivery` 不可 |
| BR-2 | `delivery` は小計が最低注文金額以上 |
| BR-3 | 配達料 300 円。小計 2,500 円以上で無料 |
| BR-4 | `sold_out` / `retired` は注文不可 |
| BR-5 | 明細単価は確定時点で固定し合計はそれから計算 |
| BR-6 | 顧客は自分の注文だけ参照 |
| BR-7 | 顧客キャンセルは `received` のみ |
| BR-8 | 配達員は担当中の配達だけ参照 |
| BR-9 | 完了後は配達員から住所・電話を見せない |
| BR-10 | 代引きは受領額が合計と一致しないと完了不可 |
| BR-11 | 営業時間外の注文は不可（`asap` も予約時刻も店舗の営業時間内） |
| BR-12 | 1 注文のピザは合計 10 枚まで |
| BR-13 | 代引き（`cash_on_delivery`）は配達のみ。店舗受取では使えない |
| BR-14 | 配達は郵便番号・住所・電話が必須 |
| BR-15 | トッピングはピザ明細にだけ付けられる |

設計の固定説明は [`docs/adr/`](docs/adr/) を参照。