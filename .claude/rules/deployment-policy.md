# Deployment Policy

Cloudflare を使う案件では、デプロイ設定を毎回ゼロから考えない。
案件ごとの差分は最小化し、`wrangler.jsonc` と `working/deployment/cloudflare.md` を正本として扱う。

## 標準方針

- アプリの配備先は `output/app/` を基点にする
- Cloudflare の設定ファイルは `output/app/wrangler.jsonc` に置く
- ローカル開発用の値は `.dev.vars` に入れ、サンプルだけを `.dev.vars.example` として管理する
- 本番 secret は `wrangler secret put` または GitHub Actions secrets で登録する
- D1 を使う場合は SQL を `output/app/migrations/` に保存し、変更履歴を残す
- アプリ固有の resource 名、binding 名、環境名は `working/deployment/cloudflare.md` に書く
- 秘密情報の実値はリポジトリに書かず、保存場所と登録状況だけを記録する

## Preview / Production の標準

- preview / モック共有は `workers_dev: true`
- production は `workers_dev: false`
- production は `custom_domain` または `routes` を必須にする
- `workers.dev` の account subdomain は Cloudflare アカウント側の設定であり、リポジトリから変えられない

## 推奨する package.json scripts

Cloudflare に配備するアプリは、可能な限り以下の scripts を持つ。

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

binding 名が `DB` でない場合は、実際の binding 名に合わせてコマンドを調整する。

## CI/CD の標準

- 自動デプロイは `.github/workflows/cloudflare-projects.yml` を標準の出発点にする
- GitHub Actions では `CLOUDFLARE_API_TOKEN` と `CLOUDFLARE_ACCOUNT_ID` を secrets に置く
- 変更された案件だけを preview 環境へデプロイする
- 本番マイグレーションは `cf:migrate:remote` を明示してから `cf:deploy` する
- トークンは最小権限で作成し、可能なら staging と production で分ける
- デプロイ後は Cloudflare Workers metrics を確認し、エラー率とレスポンス悪化を監視する

production 自動化を行う場合は、preview と別 workflow にするか、`cf:deploy:production` を明示して custom domain 設定済みの Worker だけを対象にする。

## 秘密情報の置き場所

- `output/app/wrangler.jsonc`: 公開してよい設定のみ
- `output/app/.dev.vars`: ローカル開発用 secret。コミットしない
- GitHub Actions secrets: CI/CD 用の `CLOUDFLARE_ACCOUNT_ID` と `CLOUDFLARE_API_TOKEN`
- Cloudflare Worker secrets: 実行時に Worker が読む secret
- `working/deployment/cloudflare.md`: 値そのものではなく、登録済みかどうか、名前、保管場所、更新日

## 禁止事項

- secret を `wrangler.jsonc` や `package.json` に直書きしない
- API token、パスワード、秘密鍵、接続文字列を会話・README・manifest に貼らない
- token を個人のメモ帳やチャットに平文で残さない
- マイグレーション未適用のまま deploy しない
- `output/app/` の外に Cloudflare の正本設定を分散させない
