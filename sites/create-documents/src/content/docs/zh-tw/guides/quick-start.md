---
title: 快速開始
description: 使用 Astro Starlight 範本在 JoeDocs 中建立並發佈新的文件站點。
---

JoeDocs 會自動偵測 `sites/` 下包含 `site.manifest.json` 的每個資料夾，進行獨立建構，並掛載至 `/<slug>/`。

## 1. 複製 Starlight 起始範本

將 `templates/starlight-docs/` 複製到 `sites/` 下的新目錄，目錄名稱使用專案的 URL slug（建議使用連字號 `-` 而非底線 `_`，例如 `my-project-docs`）：

```sh
cp -r templates/starlight-docs sites/my-project-docs
```

`sites/` 下的所有直接子目錄都透過根 npm 工作區（`"workspaces": ["sites/*"]`）共用相依套件。請勿提交單一站點的 `package-lock.json`——範本中的 `astro` 和 `@astrojs/starlight` 已從根目錄 `node_modules/` 共用。若為站點的 `package.json` 新增相依套件，請在儲存庫根目錄執行一次 `npm install`（若缺少相依套件，`npm run build` 也會自動執行）。

## 2. 設定 `site.manifest.json`

編輯 `sites/my-project-docs/site.manifest.json`，填入站點中繼資料：

```json
{
  "title": "My Project Docs",
  "slug": "my-project-docs",
  "description": "Guides, API references, and tutorials for My Project.",
  "outDir": "dist",
  "buildCommand": "npm run build",
  "tags": ["docs", "starlight", "markdown"],
  "framework": "Astro Starlight",
  "links": [
    { "label": "Getting Started", "path": "guides/getting-started/" }
  ]
}
```

## 3. 更新 `astro.config.mjs`

開啟 `sites/my-project-docs/astro.config.mjs`，設定 `title`、`description` 與 `sidebar` 項目，並保持 `base: process.env.SITE_BASE || '/'` 與 `trailingSlash: 'always'` 不變：

```js
export default defineConfig({
  base: process.env.SITE_BASE || '/',
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: 'My Project Docs',
      description: 'Guides and references for My Project.',
      customCss: ['./src/styles/custom.css'],
      components: {
        SocialIcons: './src/components/SocialIcons.astro',
        Footer: './src/components/Footer.astro',
      },
    }),
  ],
});
```

## 4. 撰寫 Markdown 或 MDX 頁面

在 `sites/my-project-docs/src/content/docs/` 下新增頁面。在 hero 按鈕與 Markdown 連結中使用相對路徑（如 `guides/getting-started/`），確保在任何 `SITE_BASE` 下都能正確解析。

## 5. 本機建構與預覽

在儲存庫根目錄執行：

```sh
npm run build
npm run preview
```

開啟輸出的本機 URL 並確認：

- `/` 在 **JoeDocs** 中顯示你的新卡片，且搜尋與主題篩選正常。
- `/<your-slug>/` 正確渲染站點，所有樣式、腳本與資源皆已載入。
- 頂部導覽列中的 **All docs** 可返回 JoeDocs 首頁。
