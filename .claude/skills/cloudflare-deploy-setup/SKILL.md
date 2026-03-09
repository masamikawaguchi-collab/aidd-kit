---
name: cloudflare-deploy-setup
description: >
  案件ごとのアプリを Cloudflare Workers / D1 / Assets 前提で配備できる形に整える Skill。
  ユーザーが「Cloudflare にデプロイできるようにして」「Cloudflare 用にセットアップして」
  「wrangler を設定して」「自動デプロイまで整えて」などと言ったときに使用する。
---

# Cloudflare デプロイ設定の手順

案件配下の `output/app/` を Cloudflare の deployment root として整備し、`working/deployment/cloudflare.md` と整合するように設定する。

必要に応じて以下も参照する。

- `docs/cloudflare-beginner-setup.md`
- `docs/security-performance-operations-guide.md`
- `.claude/rules/security-policy.md`
- `.claude/rules/performance-policy.md`
- `.claude/rules/operations-policy.md`
- `.claude/skills/cloudflare-deploy-setup/scripts/cloudflare-bootstrap.mjs`

## ステップ1：対象案件の特定

以下の優先順で対象案件を決める。

1. 会話で案件パスが明示されている
2. `projects/` 配下に案件が1つだけある
3. 複数ある場合はユーザーに確認する

## ステップ2：前提の確認

最低限、以下を確認する。

1. `input/manifest.md`
2. `working/requirements.md`
3. `working/deployment/cloudflare.md`
4. `output/app/` の現状

Cloudflare 用の設定に必要なのは次の情報。

- Cloudflare を使うか
- `output/app/` にアプリ本体があるか
- D1 / R2 / KV / Queues / Durable Objects のどれを使うか
- 自動デプロイを GitHub Actions にするか
- production で custom domain を使うか

情報が不足している場合は、必要最小限だけユーザーに確認する。

## ステップ3：`output/app/` を標準化する

Cloudflare 用の案件では、`output/app/` を以下の形に寄せる。

- `wrangler.jsonc`
- 必要なら `wrangler.jsonc.example` から作成する
- `.dev.vars.example`
- `migrations/`
- `package.json` の `cf:*` scripts

可能なら先に bootstrap スクリプトを使う。

```bash
node .claude/skills/cloudflare-deploy-setup/scripts/cloudflare-bootstrap.mjs \
  --project projects/YYYYMMDD_案件名 \
  --d1-mode auto
```

Cloudflare にログイン済みで、D1 作成まで CLI で進める場合:

```bash
node .claude/skills/cloudflare-deploy-setup/scripts/cloudflare-bootstrap.mjs \
  --project projects/YYYYMMDD_案件名 \
  --d1-mode create \
  --live
```

### package.json の標準 scripts

以下を追加または更新する。

```json
{
  "scripts": {
    "cf:dev": "npx wrangler dev",
    "cf:deploy": "npx wrangler deploy --env=\"\"",
    "cf:deploy:preview": "npx wrangler deploy --env=\"\"",
    "cf:deploy:production": "npx wrangler deploy --env production",
    "cf:migrate:local": "npx wrangler d1 migrations apply DB --local",
    "cf:migrate:remote": "npx wrangler d1 migrations apply DB --remote"
  }
}
```

`DB` は実際の D1 binding 名に合わせて修正する。
アプリがフレームワーク固有の起動コマンドを使う場合も、Cloudflare 用 scripts 名はこの命名に揃える。

## ステップ4：`wrangler.jsonc` を整備する

`wrangler.jsonc` は Cloudflare 設定の正本として扱う。

運用ルール:

- top-level は preview 用に `workers_dev: true`
- `env.production` は `workers_dev: false`
- production では `routes` または `custom_domain` を後で必ず追加する
- `workers.dev` の account subdomain は Cloudflare アカウントの値なので、案件ディレクトリから変えようとしない

必ず確認する項目:

- `name`
- `main`
- `compatibility_date`
- `assets.directory`
- `vars`
- `env.staging`
- `env.production`
- `d1_databases`

R2 / KV / Queues / Durable Objects を使う場合は、必要な binding を追加する。

## ステップ5：データベースと secret を整理する

### D1

- `migrations/` を作る
- マイグレーションの運用を `working/deployment/cloudflare.md` に書く
- `cf:migrate:local` と `cf:migrate:remote` を scripts に入れる

### secrets

- 実値は書かない
- `.dev.vars.example` にはキー名だけを置く
- 本番 secret は `wrangler secret put` または GitHub Actions secrets を使う

## ステップ6：CI/CD を整備する

自動デプロイが必要なら、リポジトリルートの `.github/workflows/cloudflare-projects.yml` を作成または更新する。

標準ルール:

- `projects/**/output/app/**` の変更で起動する
- 変更された案件だけを対象にする
- 各案件の `output/app/package.json` で `npm install` を実行する
- `npm run cf:migrate:remote --if-present` のあとに `npm run cf:deploy` を実行する

## ステップ7：記録を更新する

以下を更新する。

- `working/deployment/cloudflare.md`
- 必要なら `README.md` の現在の状態

`working/deployment/cloudflare.md` には、少なくとも以下を残す。

- Worker 名
- 環境名
- binding 名
- database 名
- 必要な secrets 名
- CI/CD の方式
- secret の保存場所と登録状況

## 完了報告

完了時は次を簡潔に伝える。

- どの案件を対象にしたか
- 追加 / 更新した設定ファイル
- まだ人間が入れる必要がある値
- ローカル確認や未実施項目

## 注意事項

- secret の実値は絶対にコミットしない
- account ID や API token の実値は `working/deployment/cloudflare.md` に書かない
- `wrangler.jsonc` と `package.json` scripts の整合を崩さない
- framework の既存設定を壊さない
- 既存の `package.json` scripts を消さず、必要なものだけ追記する
