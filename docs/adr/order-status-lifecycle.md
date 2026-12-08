# ADR: 注文状態遷移

Status: Accepted

## Context

店舗・顧客・配達員が注文を進める（BR-7）。

## Decision

状態遷移は README の状態図に限る。`baking` 以降の顧客キャンセルは不可。店舗のみが調理・受渡し・配達割当を行う。