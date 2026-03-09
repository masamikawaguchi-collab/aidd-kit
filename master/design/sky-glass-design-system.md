# Sky Glass UI デザインシステム

最終更新: 2026-03-06
目的: 同一テーマで複数アプリに使い回せる、UI/フロントエンド向けの共通設計ルール。Tailwind CSS 4 ベースの実装規約を含む。

---

## 1. スコープ

**対象:**

- 視覚設計（色、タイポ、余白、角丸、影、モーション）
- UIコンポーネント設計（状態、バリアント、振る舞い）
- フロントエンド実装規約（Tailwind クラスマッピング、命名、アクセシビリティ）
- レスポンシブ・ナビゲーションパターン

**対象外:**

- 業務ドメイン固有仕様（例: 在庫、受注、品種など）
- 画面ごとの個別業務フロー
- バックエンド/DB設計

---

## 2. テーマ定義

テーマ名: **Sky Glass**

ブランド特性:

| 特性 | 説明 | 実現手段 |
|------|------|----------|
| 軽さ | 空色系グラデーションと高い透明感 | `bg-gradient-to-br from-sky-50 to-blue-100`, `backdrop-blur` |
| 安心感 | 角丸と低コントラストの面構成 | `rounded-2xl` 〜 `rounded-3xl`, `border-sky-100` |
| 明瞭さ | 数値や状態は強いコントラストで明示 | `font-black`, `tabular-nums`, 色分けプログレスバー |
| 透明感 | ガラスモーフィズムによる奥行き | `bg-white/80 backdrop-blur-xl`, `shadow-xl` |

適用先: 業務アプリ、管理画面、モバイル優先の操作画面

---

## 3. デザイン原則

1. **情報優先** — データの可読性を先に確保し、装飾は補助に留める
2. **状態の一貫性** — `info/success/warning/danger` の意味を全アプリで固定
3. **操作の予測可能性** — 同種コンポーネントは同じ配置・同じ反応速度に統一
4. **1アクション1フィードバック** — 重要操作には必ず即時の視覚フィードバック
5. **モバイルファースト** — タッチ操作を前提としたUI設計、デスクトップは拡張

---

## 4. デザイントークン

### 4.1 カラートークン

#### 4.1.1 Core（背景・サーフェス・テキスト）

| トークン | CSS Variable | 値 | Tailwind クラス |
|---------|-------------|-----|----------------|
| `--bg-base` | `--bg-base` | `#f0f9ff` | `bg-sky-50` |
| `--bg-subtle` | `--bg-subtle` | `#e0f2fe` | `bg-sky-100` |
| `--bg-gradient` | — | `sky-50 → blue-100` | `bg-gradient-to-br from-sky-50 to-blue-100` |
| `--surface-1` | `--surface-1` | `rgba(255,255,255,0.70)` | `bg-white/70` |
| `--surface-2` | `--surface-2` | `rgba(255,255,255,0.80)` | `bg-white/80` |
| `--surface-3` | `--surface-3` | `rgba(255,255,255,0.95)` | `bg-white/95` |
| `--text-strong` | `--text-strong` | `#1f2937` (gray-800) | `text-gray-800` |
| `--text-default` | `--text-default` | `#4b5563` (gray-600) | `text-gray-600` |
| `--text-muted` | `--text-muted` | `#9ca3af` (gray-400) | `text-gray-400` |
| `--text-placeholder` | `--text-placeholder` | `#d1d5db` (gray-300) | `text-gray-300` / `placeholder:text-gray-300` |

#### 4.1.2 Semantic（意味色）

| 意味 | カラー | Tailwind | 用途 |
|------|--------|---------|------|
| info | `#0ea5e9` (sky-500) | `text-sky-500`, `bg-sky-50` | 情報提示、リンク、アクティブ状態 |
| success | `#10b981` (emerald-500) | `text-emerald-500`, `bg-emerald-50` | 完了、達成、ポジティブアクション |
| warning | `#f59e0b` (amber-500) | `text-amber-500`, `bg-amber-50` | 注意、途中段階 |
| danger | `#f43f5e` (rose-500) | `text-red-500`, `bg-red-50` | エラー、破壊操作、削除 |

#### 4.1.3 プログレス色コーディング

進捗率に応じた3段階カラーシステム:

| 条件 | テキスト色 | バー・グラデーション |
|------|-----------|-------------------|
| `≥ 100%` | `text-emerald-600` | `bg-gradient-to-r from-emerald-400 to-green-400` |
| `≥ 50%` | `text-sky-600` | `bg-gradient-to-r from-sky-400 to-blue-400` |
| `< 50%` | `text-amber-600` | `bg-gradient-to-r from-amber-400 to-orange-400` |

#### 4.1.4 グラデーションパターン

| 用途 | Tailwind クラス |
|------|----------------|
| ページ背景 | `bg-gradient-to-br from-sky-50 to-blue-100` |
| Primary ボタン（Sky系） | `bg-gradient-to-r from-sky-400 to-blue-500` |
| CTA ボタン（Green系） | `bg-gradient-to-r from-emerald-500 to-green-500` |
| ボタンhover（Sky） | `hover:from-sky-500 hover:to-blue-600` |

#### 4.1.5 ボーダー

| 用途 | Tailwind クラス |
|------|----------------|
| カード・入力枠 | `border border-sky-100` |
| セマンティック枠（emerald） | `border border-emerald-100` |
| 薄い区切り線 | `border-t border-gray-50` または `border-gray-100` |
| ダッシュ枠（空状態） | `border-2 border-dashed border-sky-100` |

### 4.2 タイポグラフィ

#### フォント

```css
font-family: 'Zen Maru Gothic', sans-serif;
```

Tailwind: `font-zen`（`@theme` で定義）

#### サイズ・ウェイト対応表

| 用途 | サイズ | ウェイト | Tailwind クラス |
|------|--------|---------|----------------|
| ページタイトル | 24px | 900 | `text-2xl font-black` |
| セクション見出し | 14px | 700 | `text-sm font-bold` |
| カード名称 | 16px | 700 | `font-bold text-gray-800` |
| 大型数値 | 24–30px | 900 | `text-2xl font-black tabular-nums` |
| 中型数値 | 18–20px | 900 | `text-lg font-black tabular-nums` |
| 本文 | 14px | 500 | `text-sm font-medium` |
| 補足テキスト | 12px | 700 | `text-xs font-bold text-gray-400` |
| 極小ラベル | 10px | 700 | `text-[10px] font-bold text-gray-400` |
| プレースホルダ | 14px | 500 | `text-sm placeholder:text-gray-300` |
| セクションラベル | 14px | 700 | `text-sm font-bold text-gray-400 uppercase tracking-wider` |

#### 数値表示

数値は常に `tabular-nums` を適用し、等幅で揃える:

```html
<p className="text-2xl font-black text-gray-800 tabular-nums">1,234</p>
```

大型数値に `tracking-tighter` を使用する場合がある（入力プレビュー等）。

### 4.3 スペーシング（4px 基準）

| トークン | 値 | Tailwind | 主な用途 |
|---------|-----|---------|---------|
| `space-1` | 4px | `p-1`, `gap-1` | アイコン間の微小間隔 |
| `space-1.5` | 6px | `gap-1.5`, `py-1.5` | リスト行間 |
| `space-2` | 8px | `p-2`, `gap-2` | ボタン内余白、グリッド間隔 |
| `space-3` | 12px | `p-3`, `gap-3`, `mb-3` | カード内余白 |
| `space-4` | 16px | `px-4`, `py-4` | セクション余白 |
| `space-5` | 20px | `px-5`, `py-5` | カード主要余白 |
| `space-6` | 24px | `mb-6`, `py-6` | セクション間隔 |
| `space-8` | 32px | `mb-8`, `md:px-8` | 大セクション間隔 |
| `space-24` | 96px | `pb-24` | 下部ナビ分のパディング |

### 4.4 角丸

| トークン | 値 | Tailwind | 用途 |
|---------|-----|---------|------|
| `radius-sm` | 8px | `rounded-lg` | テーブル行、小チップ |
| `radius-md` | 12px | `rounded-xl` | 入力フィールド、ボタン、アイコン枠 |
| `radius-lg` | 16px | `rounded-2xl` | カード、通知、BottomSheet内部 |
| `radius-xl` | 24px | `rounded-3xl` | BottomSheet本体、ダイアログ |
| `radius-pill` | 999px | `rounded-full` | チップ、アバター、ステップインジケータ |

### 4.5 影

| トークン | Tailwind | 用途 |
|---------|---------|------|
| `shadow-sm` | `shadow-sm` | カード基本 |
| `shadow-md` | `shadow-md` | セカンダリボタン |
| `shadow-lg` | `shadow-lg shadow-sky-200/50` | プライマリボタン |
| `shadow-xl` | `shadow-xl` | 通知、高い浮遊要素 |
| `shadow-2xl` | `shadow-2xl shadow-sky-900/20` | BottomSheet、ダイアログ |

ボタン影はセマンティックカラーの `/50` で着色:
- Sky系: `shadow-sky-200/50`
- Emerald系: `shadow-emerald-200/50`
- Red系: `shadow-red-200/50`

### 4.6 モーション

| パターン | ライブラリ | 設定 |
|---------|-----------|------|
| ページ遷移 | motion/react | `fade + 10px translateY`, `duration: 0.4` |
| カード出現 | motion/react | `fade + 12px translateY`, `delay: index * 0.03~0.05` |
| ヘッダー出現 | motion/react | `fade + 12px translateY（上）` |
| BottomSheet | motion/react | `y: '100%' → 0`, `spring: damping 30, stiffness 300` |
| ダイアログ | motion/react | `scale 0.9→1 + fade + 20px translateY` |
| プログレスバー | motion/react | `width: 0→N%`, `duration: 0.8, ease: 'easeOut'` |
| パネル開閉 | motion/react | `height: 0→auto + opacity` |
| 通知 | motion/react | `y: -50→0 + scale 0.95→1` |

**禁止:**
- 500ms超の常用アニメーション
- 意味のない常時アニメーション
- テキスト可読性を落とす移動量

### 4.7 グラスモーフィズム（Glassmorphism）

Sky Glass テーマの中核表現。半透明背景 + ブラー + 軽いボーダーの組み合わせ:

| レベル | Tailwind クラス | 用途 |
|-------|----------------|------|
| Light | `bg-white/60 backdrop-blur` | 空状態カード |
| Medium | `bg-white/80 backdrop-blur` | 一般カード、リスト行 |
| Strong | `bg-white/95 backdrop-blur-xl` | BottomSheet、ダイアログ |
| Sidebar | `bg-white/80 backdrop-blur-xl` | サイドナビ |
| Overlay | `bg-sky-900/20 backdrop-blur-sm` | オーバーレイ背景 |

汎用CSS utility:
```css
.glass-panel {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.7);
}
```

---

## 5. レイアウト規約

### 5.1 ブレークポイント

| 名前 | 幅 | 用途 |
|------|-----|------|
| `sm` | 640px | — |
| `md` | 768px | デスクトップレイアウト切替 |
| `lg` | 1024px | — |
| `xl` | 1280px | — |

### 5.2 画面コンテナ

すべてのスクリーンコンポーネント共通:

```html
<div className="h-full px-4 py-6 md:px-8 md:py-8 pb-24 overflow-y-auto custom-scrollbar">
```

- モバイル: `px-4 py-6`
- タブレット以上: `md:px-8 md:py-8`
- 下部ナビ分: `pb-24`（96px）
- スクロール: `overflow-y-auto custom-scrollbar`

### 5.3 構造パターン

#### デスクトップ（md以上）

```
┌─────────────────────────────────────┐
│ Sidebar (240px, 折りたたみ時 88px)    │ Main Content
│ ┌──────────────┐  ┌────────────────┐│
│ │ Logo + Title │  │                ││
│ │ Nav Items    │  │  Page Content  ││
│ │ Separator    │  │                ││
│ │ Disabled     │  │                ││
│ │ User Info    │  │                ││
│ └──────────────┘  └────────────────┘│
└─────────────────────────────────────┘
```

- サイドバー幅: `240px`（展開時）/ `88px`（折りたたみ時）
- 折りたたみトグル: サイドバー右端の小ボタン
- spring アニメーション: `stiffness: 300, damping: 30`

#### モバイル（md未満）

```
┌───────────────────┐
│                   │
│    Page Content   │
│                   │
│                   │
├───────────────────┤
│ ■ ホーム │ ■ 注文 │ ... │ (固定下部ナビ)
└───────────────────┘
```

- 下部ナビ: `fixed bottom-0`, `bg-white/90 backdrop-blur-xl`
- ナビアイテム数: 最大4つ（5つ以上はサイドバーのみ）
- アクティブ: `text-sky-600`、非アクティブ: `text-gray-400`

### 5.4 サイドバーナビゲーション

```tsx
// アクティブ状態
"bg-gradient-to-r from-sky-50 to-sky-100/50 text-sky-600 font-bold shadow-sm"
// 通常状態
"text-gray-500 hover:bg-sky-50/50 hover:text-sky-600"
// 無効状態
"opacity-40 cursor-default"
```

セクション区切り:
```tsx
<div className="border-t border-gray-100" />
<p className="text-[9px] text-gray-300 font-bold uppercase tracking-widest">開発中</p>
```

### 5.5 ページ遷移

```tsx
const pageVariants = {
  initial: { opacity: 0, y: 10 },
  in: { opacity: 1, y: 0 },
  out: { opacity: 0, y: -10 },
};
const pageTransition = {
  type: 'tween',
  ease: 'anticipate',
  duration: 0.4,
};
```

---

## 6. コンポーネント基準

### 6.1 Button

4バリアント × 4サイズ:

| Variant | Tailwind クラス |
|---------|----------------|
| `primary` | `bg-gradient-to-r from-sky-400 to-blue-500 text-white shadow-lg shadow-sky-200/50` |
| `secondary` | `bg-white text-gray-600 border border-sky-100 shadow-md shadow-sky-100/30 hover:bg-sky-50` |
| `outline` | `bg-transparent border-2 border-sky-300 text-sky-500 hover:bg-sky-50` |
| `danger` | `bg-red-400 text-white shadow-lg shadow-red-200/50 hover:bg-red-500` |

| Size | Tailwind クラス |
|------|----------------|
| `sm` | `text-sm px-3 py-1.5 rounded-full` |
| `md` | `text-base px-6 py-3 rounded-[1.5rem]` |
| `lg` | `text-lg px-8 py-4 rounded-[2rem]` |
| `xl` | `text-xl px-10 py-6 rounded-[2.5rem]` |

共通:
```tsx
"inline-flex items-center justify-center font-bold transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
```

CTA ボタン（グラデーション Green）:
```tsx
"bg-gradient-to-r from-emerald-500 to-green-500 text-white px-5 py-3 rounded-2xl font-bold shadow-lg shadow-emerald-200/50 hover:shadow-xl active:scale-95"
```

### 6.2 Input / Search

```tsx
// 検索入力
"w-full pl-9 pr-9 py-2.5 rounded-xl border border-sky-100 bg-white/80 text-sm font-medium text-gray-700 placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-sky-200 focus:border-sky-300 transition-all"
```

- 左にアイコン（`Search` 等）配置: `absolute left-3 top-1/2 -translate-y-1/2`
- クリアボタン: 右端に `X` アイコン

### 6.3 Card（データカード）

基本カード:
```tsx
"bg-white/80 backdrop-blur rounded-2xl border border-sky-100 shadow-sm overflow-hidden"
```

サマリーカード:
```tsx
"bg-white/80 backdrop-blur rounded-2xl border border-sky-100 shadow-sm px-4 py-3 text-center"
// 大型数値 + 極小ラベル
<p className="text-2xl font-black text-sky-600 tabular-nums">{count}</p>
<p className="text-[10px] font-bold text-gray-400">ラベル</p>
```

展開可能カード:
```tsx
// カード全体が button で、タップで展開
<button onClick={toggle} className="w-full text-left px-5 py-4">
  {/* ヘッダ行: アイコン + 名称 + 数値 */}
</button>
{isExpanded && (
  <motion.div
    initial={{ height: 0, opacity: 0 }}
    animate={{ height: 'auto', opacity: 1 }}
    transition={{ duration: 0.2 }}
    className="overflow-hidden"
  >
    <div className="px-5 pb-4 border-t border-gray-50 pt-3">
      {/* 展開コンテンツ */}
    </div>
  </motion.div>
)}
```

ヒント/情報カード:
```tsx
"bg-emerald-50/60 border border-emerald-100 rounded-xl px-4 py-3"
```

空状態カード:
```tsx
"bg-white/60 rounded-2xl border-2 border-dashed border-sky-100 p-12 text-center"
// 大きめアイコン + メッセージ + オプションリンク
```

### 6.4 アイコン付きラベル行

カード内のヘッダ行パターン:
```tsx
<div className="flex items-center gap-3">
  <div className="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center">
    <IconComponent size={20} className="text-sky-500" />
  </div>
  <div>
    <p className="font-bold text-gray-800">{title}</p>
    <p className="text-xs text-gray-400">{subtitle}</p>
  </div>
</div>
```

アイコン背景色: `bg-sky-50`（info）, `bg-emerald-50`（success）, `bg-amber-50`（warning）, `bg-red-50`（danger）

### 6.5 ConfirmDialog

Severity に応じた3段階:

| Severity | アイコン | アイコン背景 | 確認ボタン |
|---------|--------|------------|----------|
| `info` | `Info` (sky-500) | `bg-sky-50` | `primary` variant |
| `warning` | `AlertTriangle` (amber-500) | `bg-amber-50` | `primary` variant |
| `danger` | `AlertCircle` (red-500) | `bg-red-50` | `danger` variant |

ダイアログ本体:
```tsx
"bg-white/95 backdrop-blur-xl rounded-3xl p-6 md:p-8 w-full max-w-md shadow-2xl shadow-sky-200/50 border border-white"
```

- `createPortal` でbodyに描画
- AnimatePresence でアニメーション
- オーバーレイ: `bg-sky-900/20 backdrop-blur-sm`

### 6.6 BottomSheet

モバイルファーストの主要入力コンテナ:

```tsx
// 本体
"fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-xl rounded-t-3xl shadow-2xl shadow-sky-900/20 max-h-[85vh] overflow-y-auto"
// ヘッダー（sticky）
"sticky top-0 bg-white/95 backdrop-blur-xl px-5 pt-3 pb-2 border-b border-gray-100 z-10"
// ドラッグハンドル
"w-10 h-1 bg-gray-300 rounded-full mx-auto mb-3"
// コンテンツ
"px-5 py-4 pb-8"
```

- アニメーション: `y: '100%' → 0`, spring(30, 300)
- オーバーレイ: `bg-sky-900/20 backdrop-blur-sm`
- 高さ上限: `85vh`
- 閉じるボタン: `p-2 bg-gray-100 hover:bg-gray-200 rounded-full`

### 6.7 NumericPad

モバイル向けテンキー入力:

```tsx
// キー
"h-12 text-xl font-bold text-gray-600 bg-white rounded-xl shadow-sm border border-sky-50 hover:bg-sky-50 active:bg-sky-100"
// クリアキー
"h-12 text-sm font-bold text-sky-400 bg-white rounded-xl shadow-sm border border-sky-50 hover:bg-sky-50"
// 削除キー
"h-12 ... bg-white rounded-xl shadow-sm border border-sky-50 hover:bg-red-50 hover:text-red-400"
// 決定ボタン
"w-full py-3 text-lg font-bold text-white bg-gradient-to-r from-sky-400 to-blue-500 rounded-2xl shadow-lg shadow-sky-200 hover:scale-[1.02] active:scale-95 disabled:opacity-50"
```

グリッド: `grid grid-cols-3 gap-2`
最大桁数: 5桁

### 6.8 Chip / Badge

```tsx
// PotColorChip
"inline-flex items-center rounded-full border border-gray-200 bg-white px-2 py-1 text-[11px] font-bold text-gray-600"
// カラードット
"inline-block rounded-full border border-black/10"  // + style={{ backgroundColor: hex }}
```

サイズ: `compact`（`px-2 py-1 text-[11px]`）/ 通常（`px-3 py-1.5 text-xs`）

### 6.9 Notification / Toast

画面上部中央、4秒で自動閉鎖:

| Type | スタイル |
|------|---------|
| `success` | `bg-emerald-50 text-emerald-900 border-emerald-200 shadow-emerald-100` |
| `error` | `bg-red-50 text-red-900 border-red-200 shadow-red-100` |
| `info` | `bg-sky-50 text-sky-900 border-sky-200 shadow-sky-100` |

```tsx
"fixed top-6 left-0 right-0 z-[100] flex justify-center pointer-events-none px-4"
// 本体
"flex items-center gap-3 px-5 py-4 rounded-2xl shadow-xl border w-full max-w-md backdrop-blur-md"
```

オプションでアクションボタン付き（取り消し等）。

### 6.10 Progress Bar

```tsx
// 背景トラック
"h-3 bg-gray-100 rounded-full overflow-hidden"
// バー本体（motion.div）
<motion.div
  initial={{ width: 0 }}
  animate={{ width: `${percentage}%` }}
  transition={{ duration: 0.8, ease: 'easeOut' }}
  className={`h-full rounded-full ${gradientClass}`}
/>
```

バーの高さ: `h-2` 〜 `h-3`（コンテキストに応じて）

### 6.11 ステップインジケータ

BottomSheet 内のウィザードステップ表示:

```tsx
<div className="flex items-center gap-1 justify-center">
  {steps.map((_, i) => (
    <div
      className={`h-1.5 rounded-full transition-all ${
        i <= currentStep ? 'w-8 bg-emerald-400' : 'w-4 bg-gray-200'
      }`}
    />
  ))}
</div>
```

### 6.12 リスト行

```tsx
"flex items-center justify-between text-sm bg-gray-50 rounded-lg px-3 py-2"
```

---

## 7. ステート設計

全アプリ共通のUI状態:

| 状態 | 実装 |
|------|------|
| `default` | 基本スタイル |
| `hover` | `hover:bg-sky-50`, `hover:text-sky-600`, `hover:shadow-xl` |
| `focus-visible` | `focus:outline-none focus:ring-2 focus:ring-sky-200 focus:border-sky-300` |
| `active` | `active:scale-95`, `active:scale-[0.98]`, `active:bg-sky-100` |
| `disabled` | `disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100` |
| `loading` | `animate-pulse` + 操作無効化 |
| `error` | 入力枠色変更 + エラーメッセージ + アイコン |
| `success` | 成功通知 + テーマ色変更 |

ルール:
- `focus-visible` は色だけでなく `ring` で示す
- `loading` は押下不可 + 視覚インジケータ
- `error` は入力枠、ヘルプ文、アイコンの3点で示す

---

## 8. アイコン規約

ライブラリ: **lucide-react**

### サイズ規約

| 用途 | サイズ | 例 |
|------|--------|-----|
| インライン | `12px` | テキスト内アイコン（`<Sprout size={12} className="inline mr-1" />`） |
| ナビ・ボタン内 | `18–20px` | サイドバー、ボタンアイコン |
| カード見出し | `20px` | カードヘッダ内のアイコン |
| ページタイトル | `24px` | ページ見出し横のアイコン |
| 空状態 | `32–48px` | 空リスト時の大型アイコン |

### アイコン色

- テーマアイコン背景: `w-10 h-10 rounded-xl bg-{color}-50 flex items-center justify-center`
- アイコン色: `text-sky-500`, `text-emerald-500`, `text-amber-500`, `text-red-500` 等

### よく使用するアイコン

| アイコン | 用途 |
|---------|------|
| `Home` | ホーム画面 |
| `Target` | 目標・注文 |
| `Sprout` | 種まき・植物関連 |
| `Package` | 俵・パッケージ |
| `BarChart3` | 在庫・集計 |
| `Search` | 検索 |
| `X` | 閉じる・クリア |
| `Plus` | 追加 |
| `Trash2` | 削除 |
| `TrendingUp` | 進捗・トレンド |
| `ChevronLeft/Right` | ナビゲーション |
| `LogOut` | ログアウト |
| `Info`, `AlertTriangle`, `AlertCircle` | ダイアログseverity |
| `CheckCircle`, `XCircle` | 通知type |

---

## 9. アクセシビリティ基準

最低基準:

- 文字コントラスト WCAG AA 以上
- キーボードのみで主要操作完結
- `aria-label` / `aria-live` / `role="dialog"` の適用
- フォーカスの見失い防止（初期フォーカス/復帰）

実装チェック:

1. Tab移動でボタン・入力・閉じる操作が到達可能
2. モーダル/BottomSheet 表示中に背面へフォーカスが抜けない
3. 状態色は色覚多様性を考慮して文字やアイコンも併用
4. 数値の `tabular-nums` で視覚的な位置揃えを保持
5. 装飾アイコンには `aria-hidden="true"` を付与

---

## 10. フロントエンド実装規約

### 10.1 技術スタック

| 技術 | バージョン | 用途 |
|------|-----------|------|
| React | 19 | UIフレームワーク |
| Vite | 6 | ビルドツール |
| Tailwind CSS | 4 | ユーティリティCSS |
| motion/react | — | アニメーション |
| lucide-react | — | アイコン |

### 10.2 Tailwind CSS 4 設定

```css
/* src/styles.css */
@import "tailwindcss";

@theme {
  --font-zen: 'Zen Maru Gothic', sans-serif;
}
```

- Tailwind 4 では `tailwind.config.js` ではなく `@theme` ディレクティブでカスタムトークンを定義
- 色は Tailwind 組込みのカラーパレット（sky, emerald, amber, red, gray）を直接使用

### 10.3 スクロールバーカスタマイズ

```css
::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: #bae6fd; border-radius: 10px; }
```

### 10.4 コンポーネント構成

```
src/components/
├── shared/           # 汎用UIコンポーネント
│   ├── BottomSheet.tsx
│   ├── ConfirmDialog.tsx
│   └── ...
├── Button.tsx        # ボタンコンポーネント
├── Notification.tsx  # トースト通知
├── NumericPad.tsx    # テンキー入力
├── PotColorChip.tsx  # ドメイン拡張チップ
└── {feature}/       # 機能別画面コンポーネント
    └── {Feature}Screen.tsx
```

### 10.5 画面コンポーネントパターン

```tsx
// Lazy loading
const FeatureScreen = lazy(() =>
  import('./components/feature/FeatureScreen')
    .then((m) => ({ default: m.FeatureScreen }))
);

// Suspense wrapper
<Suspense fallback={<LoadingFallback />}>
  <FeatureScreen {...props} />
</Suspense>
```

### 10.6 命名規則

- コンポーネント: PascalCase（`BottomSheet`, `NumericPad`）
- 状態props: `isOpen`, `isActive`, `isLoading`
- ハンドラ: `handle{Action}` / `on{Event}`
- バリアント: `variant`, `size`, `severity`

### 10.7 ポータル使用

BottomSheet と ConfirmDialog は `createPortal(content, document.body)` で描画し、z-index の衝突を防ぐ:

| 要素 | z-index |
|------|---------|
| サイドバー | `z-20` |
| オーバーレイ背景 | `z-40` |
| BottomSheet / Dialog | `z-50` |
| 通知 | `z-[100]` |

---

## 11. 再利用テンプレート

新規アプリでの導入順:

1. `styles.css` に Tailwind 4 + `@theme` + body + スクロールバー + `.glass-panel` を設定
2. `Button` / `BottomSheet` / `ConfirmDialog` / `Notification` の4コンポーネントを移植
3. レイアウト骨格（サイドバー + 下部ナビのレスポンシブ切替）を適用
4. 画面コンポーネントは lazy import + Suspense で構成
5. 画面内のカード、リスト、プログレスバーは上記トークンで組み立てる
6. ドメイン固有のチップ・アイコンは「拡張コンポーネント」として追加

---

## 12. ドメイン拡張ポリシー

共通テーマを壊さず業務ごとに拡張するためのルール:

- **共通層:** この文書のトークン/部品のみ
- **拡張層:** ドメイン色・アイコン・用語セット（例: `PotColorChip`, `BaleUsageCard`）
- **禁止:** ドメイン都合で共通トークン値を書き換えること

拡張チップの実装例:
```tsx
// ドメイン固有のカラーチップ
<span className="inline-flex items-center rounded-full border border-gray-200 bg-white px-2 py-1 text-[11px] font-bold text-gray-600">
  <span className="mr-1.5 h-2.5 w-2.5 inline-block rounded-full border border-black/10"
        style={{ backgroundColor: domainColor }}
        aria-hidden="true" />
  {label}
</span>
```

---

## 付録 A: CSS Variables サンプル

```css
:root {
  /* Core */
  --bg-base: #f0f9ff;
  --bg-subtle: #e0f2fe;
  --surface-1: rgba(255, 255, 255, 0.70);
  --surface-2: rgba(255, 255, 255, 0.80);
  --surface-3: rgba(255, 255, 255, 0.95);
  --text-strong: #1f2937;
  --text-default: #4b5563;
  --text-muted: #9ca3af;

  /* Semantic */
  --color-info: #0ea5e9;
  --color-success: #10b981;
  --color-warning: #f59e0b;
  --color-danger: #f43f5e;

  /* Semantic surface */
  --info-bg: #f0f9ff;
  --success-bg: #ecfdf5;
  --warning-bg: #fffbeb;
  --danger-bg: #fff1f2;

  /* Typography */
  --font-sans: 'Zen Maru Gothic', sans-serif;

  /* Motion */
  --motion-fast: 150ms;
  --motion-base: 220ms;
  --motion-slow: 400ms;
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);
  --ease-emphasis: cubic-bezier(0.34, 1.56, 0.64, 1);
}
```

## 付録 B: Tailwind クラス早見表

### 背景・サーフェス
```
bg-sky-50                          → --bg-base
bg-sky-100                         → --bg-subtle
bg-gradient-to-br from-sky-50 to-blue-100  → ページ背景
bg-white/80 backdrop-blur          → カード
bg-white/95 backdrop-blur-xl       → オーバーレイ内
bg-white/60                        → 空状態
bg-gray-50                         → リスト行背景
bg-gray-100                        → プログレスバートラック
```

### テキスト
```
text-gray-800 font-black           → 見出し・大型数値
text-gray-700 font-bold            → カード内数値
text-gray-600 font-medium          → 本文
text-gray-500                      → 補足テキスト
text-gray-400 font-bold            → ラベル・セクション名
text-gray-300                      → プレースホルダ
```

### セマンティックテキスト
```
text-sky-500 / text-sky-600        → info / アクティブ
text-emerald-500 / text-emerald-600 → success / 達成
text-amber-500 / text-amber-600    → warning / 途中
text-red-400 / text-red-500        → danger / 削除
```

### ボーダー
```
border border-sky-100              → カード・入力フィールド
border border-emerald-100          → 成功系情報カード
border border-gray-200             → チップ枠
border-t border-gray-50            → 展開コンテンツ区切り
border-2 border-dashed border-sky-100 → 空状態
border border-white                → ダイアログ外枠
```

### 角丸
```
rounded-lg                         → テーブル行、リスト行
rounded-xl                         → 入力、ボタン、アイコン枠
rounded-2xl                        → カード、BottomSheet内要素
rounded-3xl                        → BottomSheet、ダイアログ
rounded-full                       → チップ、ドット、閉じるボタン
rounded-t-3xl                      → BottomSheet上部
```

### インタラクション
```
active:scale-95                    → ボタン押下
active:scale-[0.98]               → カード押下
hover:scale-[1.02]                → 強調ボタンhover
transition-all                     → 汎用トランジション
transition-colors                  → 色変化のみ
```

# TierMind Animation Guide

## 1. Core Principles
**Library:** `framer-motion`
**Feel:** Organic, Fluid, "Springy" (Not linear or mechanical).

Animations should reinforce the brand's promise of "Speed" and "Smart Technology" without being distracting.

---

## 2. Scroll Entry Animations
Elements should not just appear; they should flow into view.

**Standard Fade-Up:**
Used for sections, cards, and text blocks.
```javascript
initial={{ opacity: 0, y: 30 }}
whileInView={{ opacity: 1, y: 0 }}
viewport={{ once: true }}
transition={{ type: "spring", stiffness: 300, damping: 30 }}
```

**Staggered Children:**
When displaying grids (like the Process steps or Plan cards), delay each item slightly (`index * 0.1s`) to create a cascading effect.

---

## 3. Micro-Interactions

### Buttons
- **Hover:** Slight scale up (`scale: 1.02`) and lift (`y: -2`).
- **Tap/Click:** Slight shrink (`scale: 0.95`).
- **Primary Sheen:** A `skew-x-12` white overlay passing across the button on group hover.

### Cards
- **Hover:**
  - Translate Y (`-translate-y-2`).
  - Increase Shadow opacity/spread.
  - **Important:** Do not use tooltips for essential info on cards. Use static visible elements instead.

---

## 4. Ambient Animations
Used to keep the page feeling "alive" even when the user isn't interacting.

**Floating (Levitation):**
Used for 3D elements, icons, and hero images.
```javascript
animate={{ y: [0, -15, 0] }}
transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
```

**Pulse (Attention):**
Used for badges or status indicators.
```css
/* Tailwind Config */
animation: {
  'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
}
```

**Rotation (Logo):**
Subtle rotation or movement in background gradients.

---

## 5. Complex Sequences (Visual Demos)

### "Code Generation" Effect (Plan Section)
- **Concept:** Show speed and automation.
- **Implementation:**
  - A container with `overflow-hidden`.
  - An inner text block scrolling infinitely upwards (`y: 0` to `y: -600`).
  - A "scanline" overlay gradient to simulate CRT/Processing visuals.

### "Rocket/Connection" Visuals
- **Trigger:** Card Hover (`onMouseEnter`).
- **Effect:**
  - Rocket: Launches upward (`y: -60`) and scales up.
  - Cable: SVG path animates `pathLength` from 0 to 1.
- **Rule:** Ensure the idle state is visually balanced even without interaction (mobile support).
