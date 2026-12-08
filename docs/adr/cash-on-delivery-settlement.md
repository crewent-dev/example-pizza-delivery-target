# ADR: 代引きの受領額

Status: Accepted

## Context

配達完了時の代引き（BR-10）。

## Decision

`cash_on_delivery` は完了報告に受領額が必須。合計と一致しない場合は完了にしない。