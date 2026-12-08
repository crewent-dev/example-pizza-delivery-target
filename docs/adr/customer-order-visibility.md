# ADR: 顧客は自分の注文のみ参照できる

Status: Accepted

## Context

顧客が API と画面で注文を確認する（BR-6）。

## Decision

`Order` は顧客 ID を持つ。顧客向け API・画面は認証した本人の注文だけ返す。他人の注文は 403。画面は `/sign-in` へ転送する。