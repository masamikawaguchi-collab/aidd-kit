# Common Workflow

AIは以下の順で案件を把握する。

1. 対象案件の `README.md`
2. `input/manifest.md`
3. `working/requirements.md`
4. `working/deployment/` 配下の設定メモ
5. `working/updates/` 配下の新しいファイル
6. `input/source-files/` 内の原本資料
7. `input/assets/` 内の素材

## 基本ルール

- 原本は `input/` に残し、上書きしない
- 進行中の整理は `working/` に寄せる
- 外部共有できる完成物だけを `output/` に置く
- 共通ルールや共通デザインは `master/` を優先参照する
- デプロイ判断の根拠と環境差分は `working/deployment/` に残す
- secret、権限、ログの扱いは `security-policy.md` を優先する
- 軽量化、依存削減、キャッシュ方針は `performance-policy.md` を優先する
- デプロイ前後の確認と記録は `operations-policy.md` を優先する
- 迷う場合はまず `working/` に置く

## AIに期待すること

- 要約
- 情報整理
- 論点抽出
- 要件初稿作成
- タスク分解
- 実装初稿作成

## 人間が最終判断を持つもの

- 正式決定の確定
- 顧客に出す内容
- 優先順位変更
- 着手と停止の判断
