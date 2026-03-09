# Build Policy

実装物は案件配下の `output/` に作る。

## 出力先

- Webサイト、LP、提案用モック: `output/site/`
- アプリ、プロトタイプ: `output/app/`
- 顧客共有資料、完成ドキュメント: `output/deliverables/`

## 素材の参照順

1. `master/assets/` — 共通素材（イラスト、アイコン、ロゴ）を優先利用する
2. `input/assets/` — 案件固有の画像・動画・素材を参照する
3. 上記にない素材が必要な場合はプレースホルダーを置き、人間に素材提供を依頼する

## 実装ルール

- 原本資料は `input/` に残す
- 実装判断の背景は `working/notes/` または `working/requirements.md` に残す
- Cloudflare を使うアプリのデプロイ設定は `output/app/` を正本とする
- Cloudflare の環境名、binding、DB、CI 方針は `working/deployment/` に記録する
- 秘匿情報はリポジトリに保存せず、`.dev.vars` または Cloudflare / CI secrets で管理する
- セキュリティ判断は `security-policy.md` に従う
- 軽量化と速度改善は `performance-policy.md` に従う
- 運用記録とデプロイ手順は `operations-policy.md` に従う
- 顧客共有可能な状態になったものだけ `output/` に移動する
- 迷う場合は先に `working/` にたたき台を作る
- 成果物を作成・更新したら `output/README.md` に従いローカルサーバーで動作確認する

## 軽量化の最低ライン

- 大きい画像や動画をそのまま置かない
- 不要なライブラリを増やさない
- 初回表示で不要な JavaScript を読み込まない
- フォントと外部スクリプトを増やしすぎない
- Cloudflare のキャッシュを活かせる構成を優先する

## Cloudflare アプリの標準構成

Cloudflare Workers / Pages / D1 を使う案件では、以下を標準とする。

- アプリ本体: `output/app/`
- Wrangler 設定: `output/app/wrangler.jsonc`
- ローカル用の環境変数サンプル: `output/app/.dev.vars.example`
- D1 マイグレーション: `output/app/migrations/`
- GitHub Actions: `.github/workflows/`
- 設定メモ: `working/deployment/cloudflare.md`

Cloudflare 用の `package.json` scripts は以下の名前に揃える。

- `cf:dev`
- `cf:deploy`
- `cf:migrate:local`
- `cf:migrate:remote`
