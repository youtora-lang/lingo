# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

A collection of language-learning web apps deployed on GitHub Pages. There is no build step, no package manager, no framework, and no external dependencies — everything is plain static files edited directly.

Since 2026-07 the four lingo apps share a common core ("共通コア + 言語別設定" 構成):

- **`lingo-core.js`** — all application logic, the full screen HTML (generated into `<body>` at load), and the UI string tables (`ja` / `en`). Edit this file to change behavior, screens, or wording — the change applies to **all four apps at once**.
- **`lingo.css`** — base styles, shared by the four apps.
- **`chiilingo-theme.css` / `chiilingo-theme.js`** — the chiilingo design, loaded on top by all four apps (see below).
- **`{app}.html`** (one per app) — a thin file holding only: the `<head>` (`<link rel="manifest">` / `<link rel="apple-touch-icon">` pointing to the app's external manifest/icon files), a `window.LINGO_CONFIG` object (~10 lines of per-language settings), and a `<script src="./lingo-core.js">` tag. These files rarely need editing.
- **`{app}.manifest.json`** (one per app) — the PWA manifest as a standalone JSON file (not embedded in the HTML).
- **`{app}-icon-1024.png` / `{app}-icon-512.png`** (one pair per app) — the app icon as standalone PNG files (not embedded as a data URI).
- **`sw-{app}.js`** (one per app) — service worker; precaches the app's HTML plus `lingo-core.js`, `lingo.css`, `chiilingo-theme.css` and `chiilingo-theme.js` (cache name `{app}-v{N}`).

## 重要: lingo-core.js を編集したら必ず CORE_VERSION を更新する

**lingo-core.js に変更を加えた場合は、同ファイル冒頭の `CORE_VERSION` を編集時点の日時（JST）に必ず更新すること。** これは全アプリ共通のバージョン表示（設定画面フッターの「Last updated」）に使われる。更新を忘れると4アプリ全てで古い日時が表示され続ける。

```js
const CORE_VERSION='2026-07-02 23:26'; // 例: この行を編集時点のJST日時に更新
```

## Apps

| File | Language | UI lang | TTS locale | localStorage prefix |
|---|---|---|---|---|
| `chiilingo.html` | English | ja | `en-US` | `chiilingo_` |
| `michilingo.html` | French | ja | `fr-FR` | `michilingo_` |
| `taelingo.html` | Korean | ja | `ko-KR` | `taelingo_` |
| `chiilingojp.html` | Japanese | en | `ja-JP` | `chiilingojp_` |
| `aep_guide.html` / `aepmini_guide.html` | Guide pages (standalone) | — | — | — |

> **Note:** `codingo.html` (+ `sw-codingo.js`, png files) is scheduled for deletion and was intentionally **not** migrated to the common core. `EBC2026/` is unrelated. Do not modify these when working on lingo series tasks.

## シリーズ共通テーマ（2026-10 に chiilingo 用として追加、2026-12 から4アプリ共通）

4アプリとも chiilingo のデザインで統一している。共通コアには手を入れず、各アプリの html から次の2ファイルを追加で読み込む（ここを直すと全アプリに反映される）:

- **`chiilingo-theme.css`** — lingo.css の後に読み込む上書きスタイル。AEP Score Chart 風（太い墨色の枠、ドット付きピル、袋文字の数字、下部タブバー）。配色は全ページ共通で、緑の背景（`--page`）、白いカード、黄色の主役ボタン（`--pop`）、赤の小さな差し色（`--spot`）、墨色の線。差し色は役割を決めて使う：水色（`--aqua`）=例文・答えの面・週のまとめ、ピンク（`--pink`）=ほめる所、墨色（`--sumi`）=レベルや絞り込みの選択中、濃い緑（`--add`）=「登録する」。黄色のボタンは1画面に1つだけ。ページごとに色は変えない。`--bg` はカードの中の淡い面で、ページの背景ではない。lingo.css が `:root{` の入れ子で書かれているため、こちらも同じ入れ子で後勝ちにしている。
- **`chiilingo-theme.js`** — 画面に出る絵文字を MutationObserver で取り除く（コアの文言・HTMLはそのまま）。アイコンが必要な所（ナビ、モード、読み上げ、検索）は CSS の線画アイコンで置き換え。ステータスバーの theme-color も表示中ページの色に合わせる。単語一覧の検索窓と絞り込みボタンを `.wl-sticky` にまとめ、ホームのタイトルとともにスクロール時に上へ固定する。

各 `sw-{app}.js` はこの2ファイルもキャッシュする。テーマを変えたら4つの sw すべてのキャッシュ名の番号を上げること。コアの画面HTMLのクラス名や構造を変えるときは、このテーマが崩れないか4アプリとも確認すること。

## LINGO_CONFIG (per-app settings)

Each app HTML defines exactly this object; it is the **only** thing that differs between apps:

```js
window.LINGO_CONFIG={
  prefix:'chiilingo',      // localStorageキー・SWファイル名の元。変更禁止（保存データが読めなくなる）
  appNameDefault:'chii',   // アプリ名のデフォルト（appNameDefault+suffix=表示タイトル）
  suffix:'lingo',          // タイトルの末尾（lingo / lingojp）
  uiLang:'ja',             // UI言語（lingo-core.js の STRINGS テーブルを選択）
  targetName:'英語',        // 学習対象言語の表示名（UI言語で書く）
  nativeName:'日本語',      // 訳語側の言語の表示名
  ttsLang:'en-US',         // 読み上げ（Web Speech API）のロケール
  ttsVoice:'Samantha',     // 優先ボイス名（部分一致・省略可）
  dateLocale:'ja-JP',      // 学習報告の日付表示ロケール
};
```

Adding a fifth language = copy one thin HTML, adjust `LINGO_CONFIG`, copy/adjust the app's `{app}.manifest.json` and `{app}-icon-1024.png` / `{app}-icon-512.png`, and add a `sw-{app}.js` (copy an existing one and change the app name).

## Structure of lingo-core.js

1. **設定と文字列** — `CFG` (= `LINGO_CONFIG`), `CORE_VERSION`, `STRINGS.ja` / `STRINGS.en` → `T`. All user-visible text lives in these tables; logic refers to `T.xxx`. Dynamic strings are small arrow functions (e.g. ``remainCards:x=>`残り${x}枚` ``).
2. **画面HTML** — `renderBodyHTML()` returns the entire body as a template literal (screens, modals); it is injected via `document.body.innerHTML` on load. Language-dependent spots use `${T.xxx}` / `${CFG.xxx}`.
3. **アプリロジック** — the original chiilingo script, unchanged except that app-specific literals were replaced with `CFG`/`T` references.

`CORE_VERSION` (a JST datetime near the top of `lingo-core.js`) is shown in the settings footer as "Last updated". **Update it whenever you edit lingo-core.js.**

## Development

Open any `.html` file directly in a browser — no server needed (`lingo-core.js` / `lingo.css` load via relative paths; service worker registration fails on `file://` but is caught and ignored). There are no tests, no linting tools, and no CI configuration.

To preview the deployed result, open the file in a browser or use a local file server (e.g., `python3 -m http.server`).

### Verifying changes

When changing lingo-core.js, a quick way to verify all four apps still render and run is a headless Chromium dump (a Playwright-cached binary exists on this machine):

```bash
~/Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell \
  --headless --no-sandbox --user-data-dir=/tmp/prof --virtual-time-budget=3000 \
  --dump-dom "file://$PWD/chiilingo.html" | less
```

plus `node --check lingo-core.js` for syntax.

## App behavior reference

### Screens

Each app has these screens (toggled by adding/removing `.active` class):
- `dashScreen` — home: a suggested-word card (`lingo-suggest.js`: 20 words × A1/A2/B1/B2 per language, one `w|ph|jp|ex|exJp` per line; add, or tap refresh for another; skipped words come back after one round; level and skipped words live in `{prefix}_suggest`), then one progress card (bar, counts, streak); mode and start button in the bottom dock. With no words, an "add words" card replaces the progress
- `fcScreen` — flashcard mode (flip animation)
- `quizScreen` — 4-choice quiz
- `spellScreen` — typing/spelling mode
- `sessResultScreen` — post-session summary
- `reportScreen` — weekly bar chart
- `wordlistScreen` — searchable/filterable word list; tap a word to open its translation, speak and exclude buttons; the dock button opens `#addModal`（単語を追加、`openAddWords()`）
- `settingsScreen` — study settings and a shortcut to `#addModal`; app name, tickets, backup and reset are folded under `#setMore`（その他）

### 操作ボタンの配置（2026-12）

- 大きめのスマホ（ブラウザ表示で高さ約740px、アプリ表示で約850〜930px）を基準に作る。高い画面では余白を広げず、文字と部品を大きくする（`min-height:840px`）。小さい画面はスクロールで見る（ホームを縮めない）。余計な装飾は付けない。
- 端末の「表示サイズ」が大きいと横幅が 310px ほどになる。360px 未満の端末では core の冒頭で viewport を `width=360` に固定して縮小表示する。数字は4桁（1000語以上）でもはみ出さないか確認する。
- どの画面も「上=見るところ（ここだけスクロール）／下=押すところ（`.dock`）」。画面は `.screen` を表示領域に固定し、`.nav` と `.dock` の位置は動かさない。
- 学習画面の `.dock` は左下=読み上げ（`.speak-btn`、使えないときは消さずに disabled）、右下=進むボタン（`.main-btn`、高さ56px）で3モード共通。新しい操作を足すときもこの位置を崩さない。
- 4択・スペリングとも、正解は自動で次へ、不正解は「次へ」で進む。
- 確認画面は下から出す（`confirm()` は使わない）。キーボード表示中は `--vvh` と `body.kb-open` で高さを合わせる。

- 入力画面（`#addModal` / `#importModal`）は、キーボード表示中は説明をしまい、題名・入力欄・ボタンが必ず見える高さに縮める。
- 新しい版は `applyUpdate()` が自動で切り替える。Service Worker が入れ替わったあと、ホームを表示していて入力画面も開いていないときだけ読み込み直す（学習中は待つ）。そのため、公開のたびに sw のキャッシュ番号を上げること。

### AEP ガイド（2026-12）

- `aep_guide.html` / `aepmini_guide.html` は単独で動くページ。下のタブ（使い方・始め方・スコア）で切り替える。`#score` などで直接開ける。配色は青緑の背景、白いカード、珊瑚色の見出し、黄色のボタン。
- AEP のプロンプトは `buildPrompt()`、mini は `buildCI()`。プロンプト内にアプリとスコアのページの URL、JSON の項目名がある。直したら、Claude アプリのプロジェクトの指示にも貼り直しが必要。

### localStorage keys

Each app stores five keys, all prefixed with `CFG.prefix` (plus `{prefix}_before_idfix`, a one-time copy of words and progress kept by `repairDuplicateIds()` when it had to renumber words):
- `{prefix}_words` — JSON array of word objects
- `{prefix}_progress` — JSON object keyed by word id
- `{prefix}_history` — JSON array of study events (capped at 400)
- `{prefix}_settings` — JSON object of user preferences
- `{prefix}_tickets` — vacation ticket state (`{used, lastUsedDate, usedDates[]}`)

**Backward compatibility with these keys is a hard requirement** — existing users' data must keep loading after any refactor.

### Word object schema

```js
{ id, w, jp, num, ph, ex, exJp }
// id: derived from w via makeId(); must be unique (progress is keyed by it). makeId keeps letters of any script
// w: target language text
// jp: Japanese translation (chiilingojp: English translation)
// num: sort order (1-based, append-only)
// ph: phonetic reading (optional)
// ex: example sentence in target language (optional)
// exJp: example sentence in jp-side language (optional)
```

Words are imported via the settings screen textarea, either as a JSON array or as plain lines (`単語、訳`, one per line; see `parseWordLines()`). AEP replies may be pasted whole: `extractJsonWords()` pulls the array out of code fences and surrounding text. The field names (`w/ph/jp/ex/exJp`) are the contract with the prompts in `aep_guide.html` / `aepmini_guide.html`; change them together. Plain lines keep the existing ph/ex/exJp when they overwrite a word; unreadable lines stay in the textarea. Duplicate detection is by `w` field (exact match).

### Progress / mastery model

- Mastery = `progress[id].correct` count
- `new`: mastery 0 / `learning (early)`: 1–2 / `learning (late)`: 3–4 / `master`: ≥ 5
- Session deck composition: 50% new, 30% early, 10% late, 10% master
- Wrong answer on a master word resets mastery to 3

### Streak & vacation tickets

- Streak counts consecutive days with at least one study event in `history`
- 1 ticket earned per 3 total study days; tickets auto-fill missed days to keep streak alive
- Ticket state is stored separately in `{prefix}_tickets`

### TTS

Uses Web Speech API (`speechSynthesis`). The function is named `speakEn(text)` regardless of the target language; locale and preferred voice come from `CFG.ttsLang` / `CFG.ttsVoice`. There is an Android-specific workaround: `cancel()` is called before `speak()` with a short `setTimeout` delay.

### Font sizes

The settings screen offers only 小/中/大 for the whole app (`fontSizes.global`). Per-scope sizes saved by older versions (`global:'off'`) are still applied until the user picks a size. Font sizes are controlled via CSS custom properties (`--fs-*`). Values are stored in `settings.fontSizes` and applied on load via `applyFontSizes()` (class toggles on `<body>`).

### Known quirks (intentionally preserved)

- `settings.dailyGoal` は保存データに残っているが、どの画面でも使われていなかったため設定項目は外した（2026-12）。

## 旧 SYNC_BASE / sync check について（2026-07 廃止）

かつては chiilingo.html を正本とし、他アプリへ手動で変更を反映して
`<!-- SYNC_BASE -->` コメントで同期時刻を管理していた（合言葉「sync check」）。
共通コア化により**この運用は廃止**。ロジック・画面・文言の変更は
lingo-core.js を1回編集すれば全アプリに反映される。sync check は不要。

## Git rules

### Commit message format

Use a 2-part structure: a title line followed by a blank line and a body.

- **Title (line 1):** 40 characters or fewer. Abbreviations, symbols, and shorthand are fine — keep it concise.
- **Body:** No length limit. Explain *what* was changed and *why* in as much detail as needed.

Example:
```
fix quiz dummy candidates bug

クイズの不正解選択肢がsessionDeckからのみ補充されていたため、
語彙数が少ない場合に候補が重複する問題を修正。
WORDS全体→sessionDeckの順にフォールバックするよう変更した。
```

### Commit author identity

Always use the following git identity — never use a real name or local email address:

```
user.name  = youtora-lang
user.email = 280938766+youtora-lang@users.noreply.github.com
```

Pass these explicitly when committing if the local git config differs:

```bash
git -c user.name="youtora-lang" -c user.email="280938766+youtora-lang@users.noreply.github.com" commit -m "..."
```

### Destructive operations

Before executing any hard-to-reverse operation — including file deletion, `git reset --hard`, `git rebase`, force-push, or any rewrite of git history — present exactly what will be done and ask for explicit confirmation.
