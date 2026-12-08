# ADR: 配達員は担当配達のみ参照し完了後は個人情報を隠す

Status: Accepted

## Context

配達員が配達先に向かう（BR-8, BR-9）。

## Decision

配達員 API・画面は自分に割当中の `out_for_delivery` のみ返す。`delivered` 後は住所・電話を配達員 API から返さない。