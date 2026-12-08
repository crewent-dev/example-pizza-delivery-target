# ADR: 配達注文の受付検査

Status: Accepted

## Context

配達注文の妥当性（BR-1, BR-2, BR-11, BR-12）。

## Decision

確定時に配達エリア・最低注文金額・営業時間・ピザ枚数上限を検査する。違反時は 422 で拒否する。