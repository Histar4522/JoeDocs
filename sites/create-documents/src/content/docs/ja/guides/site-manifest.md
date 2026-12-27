---
title: サブサイトマニフェスト
description: site.manifest.json のフィールド、スラッグ検証、注入される環境変数のリファレンス。
---

`sites/` 内の各サブサイトは、ルートに `site.manifest.json` を配置して登録します。`npm run build` 実行時、`scripts/build.mjs` は `sites/` を再帰的にスキャンし、ビルド前にすべてのマニフェストを検証して `hub/manifest.generated.json` に集約します。

## マニフェストのフィールド

| フィールド | 必須 | 型 | デフォルト | 説明 |
| --- | --- | --- | --- | --- |
| `title` | はい | `string` | — | JoeDocs カードに表示されるタイトル。 |
| `slug` | はい | `string` | — | グローバルに一意な URL セグメント（`^[a-z0-9_-]+$`、`_` より `-` を推奨）。 |
| `description` | はい | `string` | — | JoeDocs インデックスに表示される簡潔な説明。 |
| `outDir` | はい | `string` | — | サブサイト内の相対ビルド出力フォルダ（`dist`、`build`、`out`、`.`）。 |
| `buildCommand` | いいえ | `string \| null` | `"npm run build"` | `outDir` を生成するコマンド。プレーンな静的 HTML の場合は `null` または `""`。 |
| `installCommand` | いいえ | `string \| null` | 自動検出 | ルート npm ワークスペースのサイト（`sites/*`）ではスキップされます。スタンドアロンサイトでは依存関係が不足または古い場合のみ `npm ci` / `npm install` を実行します。 |
| `tags` | いいえ | `string[]` | `[]` | JoeDocs の検索・フィルタリング用トピックタグ。 |
| `framework` | いいえ | `string \| null` | `null` | 検索用にインデックス化される任意のフレームワーク名。 |
| `icon` | いいえ | `string \| null` | `"file-text"` | 組み込みアイコン名（`book`、`file-text`、`compass`、`code`、`terminal`、`layers`、`rocket`、`box`、`globe`、`shield`、`wrench`）または画像パス / URL。 |
| `languages` | いいえ | `string[]` | `[fallbackLanguage]` | このドキュメントサイトがサポートする BCP 47 言語タグ（例: `["en", "zh-CN"]`）。 |
| `fallbackLanguage` | いいえ | `string` | `"en"`（または `languages[0]`） | 優先言語が未対応の場合に表示される BCP 47 フォールバック言語タグ。`languages` に含まれている必要があります。 |
| `links` | いいえ | `{ label, path }[]` | `[]` | カードに表示されるクイックリンク（`/<slug>/` からの相対パス）。 |

## スラッグとパスのルール

- スラッグ（およびフォルダ名）は `^[a-z0-9_-]+$` に一致し、`sites/` 全体で一意である必要があります。`my_project_docs` ではなく `my-project-docs` のようなハイフン形式を推奨します。
- `outDir` はサブサイトフォルダ内に収まる必要があります（ディレクトリ外へのトラバーサルは拒否されます）。
- `outDir` が `"."` の場合、`scripts/build.mjs` は `site.manifest.json`、`package.json`、`package-lock.json`、`node_modules`、`.git`、`.DS_Store` を `dist/<slug>/` から除外します。

## 共有ワークスペース依存関係

JoeDocs はルート `package.json` で `"workspaces": ["sites/*"]` を設定し、すべてのサブサイトがルートの `node_modules/` と単一の `package-lock.json` から `astro` や `@astrojs/starlight` を共有します。

- `sites/*` 配下では `installCommand` を省略し、サイト固有の `package-lock.json` を作成しないでください。
- `npm run build` では依存関係がインストール済みの場合サイトごとの `npm ci` をスキップし、不足がある場合のみルートで `npm install` を一度実行します。
- `sites/*` 外のネスト / スタンドアロンサイトでは、`node_modules` が存在しないか `package-lock.json` より古い場合のみ `npm ci` / `npm install` を実行します。

## 注入される環境変数

`installCommand` と `buildCommand` の両方で、各サブサイトに以下が渡されます。

- `ROOT_BASE`: 正規化されたルートパス（`/` または `/JoeDocs/`）。
- `SITE_BASE`: サブサイトのマウント先フルパス（`/<slug>/` または `/JoeDocs/<slug>/`）。
- `SITE_SLUG`: 検証済みの `slug` 文字列。
