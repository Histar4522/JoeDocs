---
title: 部署與 Giscus
description: 使用 ROOT_BASE 將 JoeDocs 部署至 GitHub Pages 並設定 Giscus 留言。
---

JoeDocs 在 `.github/workflows/deploy.yml` 中提供了 GitHub Actions 工作流程，每次推送至 `master` 時都會建構所有子站點並將 `dist/` 發佈至 GitHub Pages。

## 託管在 `/JoeDocs/` 下（GitHub Pages 子路徑）

當託管在 `https://Histar4522.github.io/JoeDocs/` 時，`ROOT_BASE` 必須設為 `/JoeDocs/`，以確保：

- 中央索引頁連結與 `styles.css` 在 `/JoeDocs/` 下正確解析。
- 每個子站點都收到 `SITE_BASE=/JoeDocs/<slug>/`。
- 返回首頁連結（`process.env.ROOT_BASE || '/'`）指向 `/JoeDocs/`。

`.github/workflows/deploy.yml` 會自動設定 `ROOT_BASE: /JoeDocs/` 與 `HUB_REPO_URL`。如需在推送前於本機測試相同的子路徑建構：

```sh
# macOS / Linux
ROOT_BASE=/JoeDocs/ npm run build

# Windows PowerShell
$env:ROOT_BASE='/JoeDocs/'; npm run build; Remove-Item Env:ROOT_BASE
```

如果遷移至自訂網域或 `<user>.github.io` 根儲存庫，請將 `ROOT_BASE` 改為 `/`。

## 啟用 Giscus 留言

基於 `templates/starlight-docs/` 建立的 Starlight 站點在 `src/components/Footer.astro` 中內建了隨主題同步的 Giscus 留言元件。

1. 在 GitHub 儲存庫設定中啟用 **Discussions**，並安裝 [Giscus GitHub App](https://github.com/apps/giscus)。
2. 在 [giscus.app](https://giscus.app/) 產生設定值。
3. 將設定值提交至 `src/config/giscus.ts`，或在建構時透過環境變數傳入：
   - `GISCUS_REPO`
   - `GISCUS_REPO_ID`
   - `GISCUS_CATEGORY`
   - `GISCUS_CATEGORY_ID`

當讀者切換 Starlight 主題時，頁尾會自動同步 Giscus 的 `light` / `dark` 主題。
