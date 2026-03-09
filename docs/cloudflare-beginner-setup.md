# Cloudflare 初心者向け安全セットアップ

このドキュメントは、人間が Cloudflare の初回設定をするときに読む手順書。
対象日は 2026年3月9日時点の Cloudflare / GitHub の画面と公式ドキュメントに合わせている。

## 先に結論

このリポジトリでは、Cloudflare は次の分担で使う。

- preview 共有: `workers_dev: true`
- production: `workers_dev: false` + custom domain

最初に人間がやることは 4 つだけ。

1. Cloudflare にログインする
2. Account ID を確認する
3. API token を作る
4. GitHub secrets に入れる

そのあと AI や bootstrap が `wrangler.jsonc` や D1 の設定を進める。

## 何をどこに入れるか

秘密情報の置き場所は 4 つある。

| 何を置くか | 置き場所 | Git に入れるか |
|---|---|---|
| 公開してよい設定 | `output/app/wrangler.jsonc` | 入れてよい |
| ローカル開発用 secret | `output/app/.dev.vars` | 入れない |
| GitHub Actions 用 secret | GitHub repository secrets | 入れない |
| 本番 Worker 実行用 secret | Cloudflare Worker secrets | 入れない |

一番大事なルール:

- API token を `wrangler.jsonc` に書かない
- secret を README やチャットに貼らない
- `.dev.vars` をコミットしない

## まず人間がやること

### 1. Cloudflare にログイン

```bash
npx wrangler login
```

### 2. GitHub に 2 つの secrets を入れる

- `CLOUDFLARE_ACCOUNT_ID`
- `CLOUDFLARE_API_TOKEN`

### 3. AI または bootstrap にセットアップさせる

```bash
node .claude/skills/cloudflare-deploy-setup/scripts/cloudflare-bootstrap.mjs \
  --project projects/YYYYMMDD_案件名 \
  --d1-mode auto
```

### 4. preview deploy する

```bash
cd projects/YYYYMMDD_案件名/output/app
npm run cf:deploy
```

## AI / CLI でどこまで自動化できるか

このリポジトリには、案件ごとの Cloudflare 初期化を進める bootstrap スクリプトを追加してある。

```bash
node .claude/skills/cloudflare-deploy-setup/scripts/cloudflare-bootstrap.mjs \
  --project projects/YYYYMMDD_案件名 \
  --d1-mode auto
```

このコマンドで自動化するもの:

- `output/app/wrangler.jsonc` の作成
- `output/app/package.json` の `cf:*` scripts 追加
- `output/app/.dev.vars` の雛形作成
- `output/app/src/index.ts` の最小 Worker 作成
- `working/deployment/cloudflare.md` の初期値更新

`--live` を付けると `wrangler whoami` を実行し、`--d1-mode create` なら `wrangler d1 create` まで進める。

`--live` を使う前に、一度だけ Cloudflare にログインしておく。

```bash
npx wrangler login
```

```bash
node .claude/skills/cloudflare-deploy-setup/scripts/cloudflare-bootstrap.mjs \
  --project projects/YYYYMMDD_案件名 \
  --d1-mode create \
  --live
```

ただし次は自動化しない。

- GitHub Actions secrets の実値入力
- Cloudflare Worker runtime secret の実値入力
- 本番 token の作成判断

この境界は安全のために残している。

## preview と production の分け方

このリポジトリでは、Cloudflare Workers の公開先を次の2つに分けて考える。

- モック共有 / 顧客確認: `workers_dev: true`
- 本番公開: `workers_dev: false` + custom domain

### モック共有

- URL は `https://<worker>.<account-subdomain>.workers.dev`
- すぐ見せられる
- 独自ドメイン不要

### 本番公開

- URL は `https://lp.example.com` のような独自ドメイン
- `workers_dev: false`
- `routes` または `custom_domain` の設定が必要

### 注意

`workers.dev` の subdomain は Cloudflare アカウント側の設定。
案件ディレクトリではなく、Cloudflare 側で管理する。

## 1. Cloudflare の Account ID を取得する

Cloudflare 公式では、2026年3月9日時点で次の場所から Account ID を確認できる。

### 方法A: Workers & Pages から確認する

1. Cloudflare ダッシュボードにログインする
2. `Workers & Pages` を開く
3. `Account details` を見る
4. `Account ID` の `Click to copy` を押す

### 方法B: Account home から確認する

1. Cloudflare ダッシュボードで `Account home` を開く
2. アカウント行のメニューボタンを押す
3. `Copy account ID` を選ぶ

### 保存方法

- 値は GitHub secret `CLOUDFLARE_ACCOUNT_ID` に入れる
- 個人の安全なパスワードマネージャーにも控えてよい
- README や `manifest.md` に値を貼らない

## 2. Cloudflare の API Token を作る

CI/CD で `wrangler deploy` を実行するには、Cloudflare 公式の案内どおり API token と account ID が必要。

### 作成手順

1. Cloudflare ダッシュボードで `Manage Account > API Tokens` を開く
2. `Create Token` を押す
3. `Edit Cloudflare Workers` を探して `Use Template` を押す
4. token 名を付ける

推奨名:

- `github-actions-aidd-staging`
- `github-actions-aidd-production`

5. 対象 account を 1 つだけに絞る
6. 必要なら zone も絞る
7. `Create Token` を押す
8. 表示された token をその場でコピーする

### セキュアな考え方

- production と staging は token を分ける
- 使い回し token を作らない
- 不要に広い権限を付けない
- token 値は一度しか表示されない前提で扱う
- コピーしたらすぐ GitHub secret に登録し、平文メモを消す

## 3. GitHub にデプロイ用 secret を入れる

このリポジトリの GitHub Actions では、最低限次の 2 つが必要。

- `CLOUDFLARE_ACCOUNT_ID`
- `CLOUDFLARE_API_TOKEN`

### 入力場所

1. GitHub で対象リポジトリを開く
2. `Settings`
3. 左メニューの `Secrets and variables`
4. `Actions`
5. `Secrets` タブ
6. `New repository secret`

### 登録する値

#### `CLOUDFLARE_ACCOUNT_ID`

- Name: `CLOUDFLARE_ACCOUNT_ID`
- Secret: さきほどコピーした Account ID

#### `CLOUDFLARE_API_TOKEN`

- Name: `CLOUDFLARE_API_TOKEN`
- Secret: さきほど作成した API token

### より安全にしたい場合

- `Settings > Environments` で `staging` と `production` を作る
- 本番用 secret は environment secrets に入れる
- production には reviewer を要求する

## 4. ローカル開発用 secret を入れる

ローカルでは `output/app/.dev.vars` を使う。

### 手順

1. `output/app/.dev.vars.example` を見る
2. 同じ場所に `output/app/.dev.vars` を作る
3. 必要な値を自分の環境用に入れる

例:

```dotenv
APP_ENV=development
SESSION_SECRET=replace-with-random-value
API_KEY=replace-with-local-key
```

### 注意

- `.dev.vars` は Git に入れない
- `.dev.vars.production` のような環境別ファイルも Git に入れない
- `vars` と `secret` を混同しない

## 5. 本番 Worker に secret を入れる

本番で Worker が読む secret は Cloudflare に登録する。

### CLI で入れる方法

```bash
npx wrangler secret put SESSION_SECRET
```

環境別に入れる場合:

```bash
npx wrangler secret put SESSION_SECRET --env production
```

### ダッシュボードで入れる方法

1. Cloudflare ダッシュボードで `Workers & Pages`
2. 対象 Worker を選ぶ
3. `Settings`
4. `Variables and Secrets`
5. `Add`
6. `Secret` を選ぶ
7. 名前と値を入れて保存する

### どちらを使うべきか

- 日常運用は CLI でもよい
- 画面で確認したい初心者は dashboard でもよい
- ただし値の管理ルールは同じ

## 6. 何をどこに置くかの最終整理

### `wrangler.jsonc` に置いてよいもの

- Worker 名
- `main`
- `assets.directory`
- `vars` のうち公開してもよい値
- D1 binding 名
- D1 database 名

### `wrangler.jsonc` に置いてはいけないもの

- API token
- API key
- session secret
- DB パスワード
- OAuth secret

### GitHub secrets に置くもの

- `CLOUDFLARE_ACCOUNT_ID`
- `CLOUDFLARE_API_TOKEN`

### Cloudflare Worker secrets に置くもの

- `SESSION_SECRET`
- 外部 API key
- バックエンド接続に必要な secret

## 初回セットアップ後のチェックリスト

- [ ] `output/app/wrangler.jsonc` を作成した
- [ ] `output/app/.dev.vars` を作成した
- [ ] `CLOUDFLARE_ACCOUNT_ID` を GitHub secret に登録した
- [ ] `CLOUDFLARE_API_TOKEN` を GitHub secret に登録した
- [ ] Worker runtime secret を Cloudflare に登録した
- [ ] `npm run cf:dev` でローカル確認した
- [ ] `npm run cf:deploy` で preview deploy できる状態にした
- [ ] production 用 custom domain 方針を決めた

## 漏えいが疑われたとき

1. Cloudflare の API token を失効する
2. 新しい token を作る
3. GitHub secret を更新する
4. Cloudflare runtime secret も必要なら入れ替える
5. どこまで影響したかを記録する

## 参考

- Cloudflare: Find account and zone IDs
  https://developers.cloudflare.com/fundamentals/account/find-account-and-zone-ids/
- Cloudflare: Create API token
  https://developers.cloudflare.com/fundamentals/api/get-started/create-token/
- Cloudflare: GitHub Actions for Workers
  https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/
- Cloudflare: Secrets
  https://developers.cloudflare.com/workers/configuration/secrets/
- GitHub Docs: Using secrets in GitHub Actions
  https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions
