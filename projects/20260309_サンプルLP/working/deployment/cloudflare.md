# Cloudflare Deployment

## 配備方針

- 配備対象: Cloudflare Workers
- アプリの実体パス: `output/app`
- デプロイ方式: github-actions
- 対象ブランチ: main
- workers.dev subdomain の扱い: account-level。案件ディレクトリからは変更不可

## Workers / Pages

- Worker 名: lp
- エントリーポイント: src/index.ts
- Assets 出力先: (未設定)
- Preview URL: https://lp.naemane.workers.dev
- Production custom domain: 未設定
- workers.dev URL: https://lp.naemane.workers.dev
- カスタムドメイン:

## データベースとバックエンド

### D1

- 利用するか: はい
- Binding 名: DB
- Database 名: lp-db
- Database ID の保管場所: wrangler.jsonc / Cloudflare dashboard
- Migrations path: `output/app/migrations`

### R2

- 利用するか: いいえ
- Binding 名:
- Bucket 名:

### KV

- 利用するか: いいえ
- Binding 名:
- Namespace ID の保管場所:

### Queues / Durable Objects / Hyperdrive

- 利用するもの:
- Binding 名:
- 備考:

## 環境変数

### vars

- `APP_ENV`:

### secrets

- `API_KEY`: Cloudflare secret / GitHub secret / ローカルのみ
- `SESSION_SECRET`: Cloudflare secret / GitHub secret / ローカルのみ

## 秘密情報の登録状況

- `CLOUDFLARE_ACCOUNT_ID`: GitHub Actions secret 登録済み / 未登録
- `CLOUDFLARE_API_TOKEN`: GitHub Actions secret 登録済み / 未登録
- `.dev.vars`: 作成済み / 未作成
- Cloudflare runtime secrets: 登録済み / 未登録
- 実値の保管場所: パスワードマネージャー / Cloudflare / GitHub
- 最終更新日: 2026-03-09

## CI/CD

- GitHub Actions workflow: .github/workflows/cloudflare-projects.yml
- 必要な GitHub secrets: CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN
- デプロイ前チェック: wrangler whoami, .dev.vars, GitHub secrets, migrations
- 直近の deploy: 2026-03-09 / Version ID e70e3d99-abc2-4211-9120-e79790a9defc
- 直近の migration 確認: 2026-03-09 / 0001_create_contact_leads.sql を適用
- 問い合わせ保存確認: 2026-03-09 / `contact_leads` に 1 件挿入

## 状態チェック

- [x] `wrangler.jsonc` を作成
- [x] `.dev.vars.example` を作成
- [x] `.dev.vars` をローカルで作成
- [x] `migrations/` を作成
- [x] `package.json` の Cloudflare scripts を整備
- [ ] GitHub Actions secrets を登録
- [ ] `npm run cf:dev` でローカル確認
- [x] `cf:migrate:remote` を確認
- [x] `cf:deploy` を確認
