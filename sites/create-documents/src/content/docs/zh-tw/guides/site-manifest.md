---
title: 子站點清單
description: site.manifest.json 欄位、slug 驗證與注入環境變數參考。
---

`sites/` 內的每個子站點透過在根目錄放置 `site.manifest.json` 檔案進行註冊。在 `npm run build` 期間，`scripts/build.mjs` 會遞迴掃描 `sites/`，在建構前驗證所有清單，並彙整至 `hub/manifest.generated.json`。

## 清單欄位

| 欄位 | 必填 | 型別 | 預設值 | 說明 |
| --- | --- | --- | --- | --- |
| `title` | 是 | `string` | — | 在 JoeDocs 卡片上顯示的標題。 |
| `slug` | 是 | `string` | — | 全域唯一的 URL 片段（`^[a-z0-9_-]+$`；優先使用 `-` 而非 `_`）。 |
| `description` | 是 | `string` | — | 在 JoeDocs 索引頁顯示的簡短說明。 |
| `outDir` | 是 | `string` | — | 子站點內的相對建構輸出目錄（`dist`、`build`、`out` 或 `.`）。 |
| `buildCommand` | 否 | `string \| null` | `"npm run build"` | 用於產生 `outDir` 的指令。純靜態 HTML 請設為 `null` 或 `""`。 |
| `installCommand` | 否 | `string \| null` | 自動偵測 | 根 npm 工作區站點（`sites/*`）會自動略過；獨立站點僅在相依套件缺失或過期時執行 `npm ci` / `npm install`。 |
| `tags` | 否 | `string[]` | `[]` | 用於 JoeDocs 搜尋與篩選的主題標籤。 |
| `framework` | 否 | `string \| null` | `null` | 用於搜尋索引的可選框架標籤。 |
| `icon` | 否 | `string \| null` | `"file-text"` | 內建圖示名稱（`book`、`file-text`、`compass`、`code`、`terminal`、`layers`、`rocket`、`box`、`globe`、`shield`、`wrench`）或相對路徑/URL 圖片。 |
| `languages` | 否 | `string[]` | `[fallbackLanguage]` | 該文件站點支援的 BCP 47 語言標籤（例如 `["en", "zh-CN"]`）。 |
| `fallbackLanguage` | 否 | `string` | `"en"`（或 `languages[0]`） | 當訪客偏好語言不受支援時使用的 BCP 47 備援語言標籤，必須包含在 `languages` 中。 |
| `links` | 否 | `{ label, path }[]` | `[]` | 卡片上的快速跳轉連結，相對於 `/<slug>/` 解析。 |

## Slug 與路徑規則

- Slug（以及子站點目錄名）必須符合 `^[a-z0-9_-]+$`，並在整個 `sites/` 目錄樹中唯一。建議使用連字號（`-`）而非底線（`_`），例如 `my-project-docs`。
- `outDir` 必須解析在子站點目錄內部（禁止路徑穿越）。
- 當 `outDir` 為 `"."` 時，`scripts/build.mjs` 會從 `dist/<slug>/` 中排除 `site.manifest.json`、`package.json`、`package-lock.json`、`node_modules`、`.git` 與 `.DS_Store`。

## 共用工作區相依套件

JoeDocs 在根 `package.json` 中設定了 `"workspaces": ["sites/*"]`，所有子站點共用根目錄 `node_modules/` 與單一 `package-lock.json` 中的相依套件（如 `astro` 與 `@astrojs/starlight`）。

- 對於 `sites/*` 下的站點，請省略 `installCommand` 並避免建立單一站點的 `package-lock.json`。
- 在 `npm run build` 期間，若相依套件已安裝則會略過單站點的 `npm ci`，僅在缺少工作區相依套件時於根目錄執行一次 `npm install`。
- 對於 `sites/*` 之外的巢狀/獨立站點，僅在 `node_modules` 缺失或舊於 `package-lock.json` 時執行 `npm ci` / `npm install`。

## 注入的環境變數

在 `installCommand` 與 `buildCommand` 執行期間，每個子站點都會收到：

- `ROOT_BASE`：正規化後的根路徑（`/` 或 `/JoeDocs/`）。
- `SITE_BASE`：子站點完整掛載路徑（`/<slug>/` 或 `/JoeDocs/<slug>/`）。
- `SITE_SLUG`：已驗證的 `slug` 字串。
