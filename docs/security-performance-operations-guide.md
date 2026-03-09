# セキュリティ・性能・運用ガイド

このドキュメントは **人間向けの簡易ガイド**。
細かいルール本体は `.claude/rules/` にあるが、人間はまずここだけ読めば十分。

## 先に結論

- secret は repo に入れない
- 重い画像や不要なライブラリを入れない
- deploy 前後に確認を入れる
- 問題が出たら追加 deploy を止める

## 1. セキュリティ

### 最低限のルール

- secret を repo に入れない
- token は最小権限にする
- 本番と検証環境を分ける
- ログに個人情報や認証情報を出さない
- 外部入力は必ず検証する

### 実装で気をつけること

- フォームはバリデーションする
- HTML をそのまま差し込まない
- 認証済みでも認可を確認する
- 管理画面や API に rate limit を検討する
- エラー表示はユーザー向けに短く、詳細は内部ログへ

### Cloudflare で追加したいもの

- `Content-Security-Policy`
- `X-Frame-Options`
- `X-Content-Type-Options`
- `Referrer-Policy`
- `Permissions-Policy`

## 2. パフォーマンス

### 軽く作るコツ

- 画像は使うサイズに縮小してから置く
- 動画は自動再生を乱用しない
- フォントを増やしすぎない
- 依存パッケージを必要最小限にする
- 初回表示に不要な JavaScript を送らない

### Cloudflare で活かすこと

- 静的資産は Cloudflare assets で配る
- ハッシュ付き静的ファイルは長めにキャッシュする
- 同じデータ取得を繰り返さない
- Worker の処理は短く保つ

### リリース前に見ること

- モバイルで重くないか
- 画像が大きすぎないか
- 外部スクリプトが多すぎないか
- 主要操作で待ち時間が長くないか

## 3. 運用

### デプロイ前

- 必要 secret が入っているか
- DB migration があるか
- rollback できるか
- staging で確認したか

### デプロイ後

- トップページを開く
- 主要導線を実際に操作する
- Cloudflare metrics を見る
- エラーが出たら追加 deploy を止める

### 記録

- いつ
- 誰が
- どの案件に
- 何を出したか
- 何を戻せるか

これを `working/deployment/cloudflare.md` と `working/updates/` に残す。

## 関連ルール

- `.claude/rules/security-policy.md`
- `.claude/rules/performance-policy.md`
- `.claude/rules/operations-policy.md`
- `.claude/rules/deployment-policy.md`
