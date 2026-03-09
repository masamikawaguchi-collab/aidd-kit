# Operations Policy

運用は「デプロイできる」だけでは足りない。安全に更新できて、失敗時に止められる状態を作る。

## デプロイ前

- `working/deployment/cloudflare.md` を更新する
- 本番に必要な secret が登録済みか確認する
- D1 を使う場合はマイグレーションを確認する
- 変更範囲が広い場合は staging で先に確認する
- rollback の方法がある状態で deploy する

## デプロイ時

- `cf:migrate:remote` の要否を確認する
- `cf:deploy` の前に build エラーがないことを確認する
- 大きい変更は一度にまとめすぎない
- 本番変更の担当者と日時を残す

## デプロイ後

- 主要画面を実際に開く
- ログイン、送信、保存など重要フローを確認する
- Workers metrics でエラー率と実行時間を見る
- 不具合が出たら原因がわかるまで追加 deploy を止める

## 記録

- resource 名、domain、branch、CI/CD 方式を `working/deployment/cloudflare.md` に残す
- secret の値そのものではなく、登録済みかどうか、誰が管理しているか、更新日を残す
- 障害や事故は `working/updates/` か `working/notes/` に記録する
