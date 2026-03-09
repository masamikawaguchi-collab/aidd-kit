# AIDD Kit

AI と人間で案件を進めて、最終的に Cloudflare へデプロイして納品するための最小構成。

この README は **人間向けの入口**。
AI に読ませる細かいルールは `.claude/` に分けてある。

## まずこれだけ読めばOK

このディレクトリでは、基本的に次の流れで進める。

1. AI に「プロジェクトを作成して」と頼む（/project-createでも可）
2. `projects/YYYYMMDD_案件名/` ができる
3. `input/manifest.md` に案件情報を入れる（ClaudeCodeに入力を委託も可）
4. AI に「要件を整理して」と頼む
5. AI に「LPを作って」または「アプリを作って」と頼む
6. Cloudflare に出すなら AI に「Cloudflare 用にセットアップして」と頼む
7. 最後に Cloudflare に deploy して納品する

## このリポジトリでできること

- 案件ごとにディレクトリを複製して進められる
- AI に要件整理、実装、Cloudflare セットアップを頼める
- `output/app/` を Cloudflare Workers / D1 前提で整えられる
- preview 用 URL でモック共有できる
- 本番は custom domain 前提で運用できる

## 人間が読む場所

人間はまずこの順で見る。

1. `README.md`
2. `docs/cloudflare-beginner-setup.md`
3. `docs/security-performance-operations-guide.md`
4. 対象案件の `projects/<案件>/README.md`
5. 対象案件の `projects/<案件>/working/deployment/cloudflare.md`

### 人間向けドキュメント

| ファイル | 何がわかるか |
|---|---|
| `README.md` | 全体の流れ |
| `docs/cloudflare-beginner-setup.md` | Cloudflare の初回セットアップと secrets の入れ方 |
| `docs/security-performance-operations-guide.md` | セキュリティ、軽量化、運用の基本 |
| `projects/<案件>/README.md` | その案件の現在地 |
| `projects/<案件>/working/deployment/cloudflare.md` | その案件の配備情報 |

## AI が読む場所

AI は細かい実装ルールを `.claude/` から読む。
人間は全部を毎回読む必要はない。

### AI 向けルール

| ファイル | 役割 |
|---|---|
| `.claude/rules/common-workflow.md` | AI が最初に何を読むか |
| `.claude/rules/design-usage.md` | デザインの参照ルール |
| `.claude/rules/build-policy.md` | どこに何を作るか |
| `.claude/rules/deployment-policy.md` | Cloudflare 運用の標準 |
| `.claude/rules/security-policy.md` | secrets と安全性の基本 |
| `.claude/rules/performance-policy.md` | 軽量化と速度改善の基本 |
| `.claude/rules/operations-policy.md` | deploy 前後の確認と記録 |

### AI に頼めること

| 依頼 | 何が起きるか |
|---|---|
| 「プロジェクトを作成して」 | 案件ディレクトリを作る |
| 「要件を整理して」 | `working/requirements.md` を作る |
| 「LPを作って」 | `output/site/` または `output/app/` に実装する |
| 「Cloudflare 用にセットアップして」 | `wrangler.jsonc`、D1、scripts、配備メモを整える |

## いちばん大事な考え方

このリポジトリは 3 層で分けて使う。

```text
master/   = 全案件で使い回す共通資産
projects/ = 案件ごとの実データ、進行、成果物
.claude/  = AI のルールとスキル
```

迷ったらこう考える。

- 共通で使うもの → `master/`
- その案件だけのもの → `projects/`
- AI の動き方 → `.claude/`

## 案件の進め方

### 1. プロジェクトを作る

AI にこう頼む。

```text
プロジェクトを作成して
```

すると `projects/YYYYMMDD_案件名/` ができる。

### 2. 案件情報を入れる

人間がやること:

- `projects/<案件>/input/manifest.md` を埋める
- 画像や動画を `projects/<案件>/input/assets/` に入れる
- 原本資料を `projects/<案件>/input/source-files/` に入れる

### 3. 要件を整理する

AI にこう頼む。

```text
要件を整理して
```

すると `projects/<案件>/working/requirements.md` ができる。

### 4. 実装する

AI にこう頼む。

```text
サンプルLPを作って
```

または

```text
問い合わせフォーム付きのアプリを作って
```

実装先:

- Webサイト、LP → `output/site/`
- Cloudflare に出すアプリ、フォーム付き LP → `output/app/`

### 5. Cloudflare 用に整える

AI にこう頼む。

```text
Cloudflare 用にセットアップして
```

すると次が整う。

- `output/app/wrangler.jsonc`
- `output/app/package.json`
- `output/app/migrations/`
- `working/deployment/cloudflare.md`

### 6. デプロイする

preview 共有なら:

```bash
cd projects/<案件>/output/app
npm run cf:deploy
```

production なら:

```bash
cd projects/<案件>/output/app
npm run cf:deploy:production
```

ただし production は custom domain 前提。

## Cloudflare の考え方

このリポジトリでは、Cloudflare の公開先を 2 つに分ける。

| 用途 | 設定 | 使い方 |
|---|---|---|
| モック共有、確認 | `workers_dev: true` | preview 用 URL でそのまま見せる |
| 本番公開 | `workers_dev: false` | custom domain で公開する |

### preview のイメージ

- まず早く見せたい
- 仮URLで十分
- 顧客確認やモック共有をしたい

### production のイメージ

- 独自ドメインで公開したい
- 納品URLをきれいにしたい
- 本番運用として使いたい

詳しくは `docs/cloudflare-beginner-setup.md` を見る。

## secrets はどこに入れるか

これだけ覚えれば十分。

| 何を入れるか | 入れる場所 |
|---|---|
| ローカル開発用 secret | `output/app/.dev.vars` |
| GitHub Actions 用 | GitHub Actions secrets |
| Worker 実行時 secret | Cloudflare Worker secrets |
| 公開してよい設定 | `output/app/wrangler.jsonc` |

やってはいけないこと:

- API token を README に書く
- secret を chat に貼る
- `.dev.vars` を commit する


## ディレクトリ構成

```text
.
├── master/
│   ├── design/
│   ├── assets/
│   └── templates/
├── projects/
│   └── YYYYMMDD_案件名/
│       ├── input/
│       ├── working/
│       └── output/
├── .claude/
│   ├── rules/
│   └── skills/
└── docs/
```

### `projects/<案件>/` の中身

| フォルダ | 役割 |
|---|---|
| `input/` | 最初にもらった情報 |
| `working/` | 進行中のメモ、要件、配備情報 |
| `output/` | 実装物、納品物 |

## 納品までの最低ライン

この 5 つが揃えば、かなり迷いにくい。

1. `input/manifest.md` が埋まっている
2. `working/requirements.md` がある
3. `output/app/` か `output/site/` に実装がある
4. `working/deployment/cloudflare.md` が更新されている
5. Cloudflare に deploy できている

## 迷ったとき

- 何を読めばいいかわからない → `README.md`
- Cloudflare がわからない → `docs/cloudflare-beginner-setup.md`
- secrets が怖い → `docs/cloudflare-beginner-setup.md`
- 軽量化や安全性が不安 → `docs/security-performance-operations-guide.md`
- その案件の状態が知りたい → `projects/<案件>/README.md`
