# ADR: 受け渡し・支払・明細の制約

Status: Accepted

## Context

注文の受け渡し方法と支払、トッピングの付け先（BR-13〜15）。

## Decision

- 代引きは `delivery` のみ。`pickup` で `cash_on_delivery` を選んだ注文は拒否する（422）。
- `delivery` は郵便番号・住所・電話がすべて必要。欠ける場合は拒否する（422）。
- トッピング ID は `pizza` カテゴリの明細にだけ付けられる。それ以外は拒否する（400）。