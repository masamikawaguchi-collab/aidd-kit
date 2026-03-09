# Security Policy

アプリやサイトを作るときは、見た目や機能より先に「秘密情報を漏らさない」「不要な権限を持たせない」を守る。

## 秘密情報の基本分類

### 絶対にコミットしないもの

- Cloudflare API token
- API key
- DB パスワード
- OAuth secret
- セッション署名鍵
- `.dev.vars`
- `.env`

### リポジトリに置いてよいもの

- `wrangler.jsonc`
- binding 名
- Worker 名
- D1 database 名
- 例示用の `.dev.vars.example`

### 注意して扱うもの

- account ID
- zone ID
- database ID
- namespace ID

これらはパスワードではないが、運用上のメタデータなので、公開リポジトリや雑な共有は避ける。

## Cloudflare の秘密情報ルール

- secret は `wrangler.jsonc` の `vars` に入れない
- ローカルは `output/app/.dev.vars` に置く
- 本番は `wrangler secret put` または Cloudflare dashboard の Secrets を使う
- CI/CD は GitHub Actions secrets を使う
- token は最小権限、最小スコープ、最短期限を基本とする
- staging と production は token と secret を分けるのを推奨する

## GitHub Actions の秘密情報ルール

- デプロイ用 secret は `Settings > Secrets and variables > Actions` に登録する
- 本番向けは environment secrets を優先してもよい
- secret 名は大文字スネークケースに揃える
- workflow のログに secret を出さない
- `echo $SECRET_NAME` のような出力をしない

## 実装時の最低限の防御

- 認証が必要な画面や API は必ず認証と認可を分けて確認する
- 入力値は信用せず、長さ・型・形式を検証する
- HTML を描画する箇所は XSS を意識してエスケープする
- 外部 URL は SSRF や open redirect を避ける
- エラー文に内部構造や secret を含めない
- ログに個人情報、token、cookie を出さない

## レスポンスヘッダー

静的配信や SSR を行う場合は、必要に応じて以下を設定する。

- `Content-Security-Policy`
- `X-Frame-Options`
- `X-Content-Type-Options`
- `Referrer-Policy`
- `Permissions-Policy`

## インシデント時の行動

- token 漏えいが疑われたら即時失効し、再発行する
- 影響範囲を `working/deployment/` または `working/notes/` に記録する
- 本番障害時は deploy を止め、原因調査とロールバックを優先する
