# lingo

ブラウザで動く、自分専用の単語アプリです。登録もインストールもいりません。
学習データは、使っている端末の中だけに保存されます。

## アプリ

| 学ぶ言語 | アプリ | 画面の言語 |
|---|---|---|
| 英語 | [chiilingo](https://youtora-lang.github.io/lingo/chiilingo.html) | 日本語 |
| フランス語 | [michilingo](https://youtora-lang.github.io/lingo/michilingo.html) | 日本語 |
| 韓国語 | [taelingo](https://youtora-lang.github.io/lingo/taelingo.html) | 日本語 |
| Japanese | [chiilingojp](https://youtora-lang.github.io/lingo/chiilingojp.html) | English |

スマホの「ホーム画面に追加」を使うと、アプリのように開けます。

## 使い方

1. ホームのおすすめカード（「今日のおすすめ」を学習言語で表示）から登録するか、「単語一覧」の「単語を追加」に `単語、訳` を1行ずつ貼ります。
2. ホームでフラッシュ、4択クイズ、スペリングから選んで始めます。
3. 5回正解した単語は「定着済み」になります。

データは端末ごとに保存されます。機種変更の前に「設定」の「その他」からバックアップしてください。

## AEP（会話から単語を増やす）

Claude のプロジェクトで AI の友人と会話し、出てきた単語を lingo に入れるためのガイドです。無料プランでも使えます。

- [AEP ガイド](https://youtora-lang.github.io/lingo/aep_guide.html)：会話、ふり返り、単語の書き出し
- [AEP mini ガイド](https://youtora-lang.github.io/lingo/aepmini_guide.html)：単語の登録だけ

## 開発メモ

ビルド不要の静的ファイルを GitHub Pages で配信しています。

| ファイル | 役割 |
|---|---|
| `lingo-core.js` | 4アプリ共通の機能、画面、文言 |
| `lingo-suggest.js` | おすすめの単語（言語ごとに4レベル、各20語） |
| `lingo.css`、`chiilingo-theme.css`、`chiilingo-theme.js` | 4アプリ共通のデザイン |
| `{app}.html`、`{app}.manifest.json`、`sw-{app}.js` | アプリごとの設定とオフライン対応 |
| `aep_guide.html`、`aepmini_guide.html` | AEP のガイドとプロンプト |

詳しい決まりは [CLAUDE.md](CLAUDE.md) にあります。
