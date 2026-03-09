# Design Usage

デザイン判断は案件ごとにゼロから作らず、まず `master/design/` を参照する。

## 参照優先順

1. `master/design/design-system.md`
2. 案件固有の追加メモ

## ルール

- カラー、余白、タイポグラフィ、UIパターンは `master/design/` を基準にする
- 案件側では「どのパターンを使うか」だけ決める
- 案件固有のアセットが必要な場合だけ `projects/<案件>/output/` 配下に置く
- 共通利用できるアセットは `master/assets/` に寄せる
