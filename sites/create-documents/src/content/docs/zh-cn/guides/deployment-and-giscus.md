---
title: 部署与 Giscus
description: 使用 ROOT_BASE 将 JoeDocs 部署到 GitHub Pages 并配置 Giscus 评论。
---

JoeDocs 在 `.github/workflows/deploy.yml` 中提供了 GitHub Actions 工作流，每次推送到 `master` 时都会构建所有子站点并将 `dist/` 发布到 GitHub Pages。

## 托管在 `/JoeDocs/` 下（GitHub Pages 子路径）

当托管在 `https://Histar4522.github.io/JoeDocs/` 时，`ROOT_BASE` 必须设为 `/JoeDocs/`，以确保：

- 中央索引页链接与 `styles.css` 在 `/JoeDocs/` 下正确解析。
- 每个子站点都收到 `SITE_BASE=/JoeDocs/<slug>/`。
- 返回首页链接（`process.env.ROOT_BASE || '/'`）指向 `/JoeDocs/`。

`.github/workflows/deploy.yml` 会自动设置 `ROOT_BASE: /JoeDocs/` 和 `HUB_REPO_URL`。如需在推送前于本地测试相同的子路径构建：

```sh
# macOS / Linux
ROOT_BASE=/JoeDocs/ npm run build

# Windows PowerShell
$env:ROOT_BASE='/JoeDocs/'; npm run build; Remove-Item Env:ROOT_BASE
```

如果迁移到自定义域名或 `<user>.github.io` 根仓库，请将 `ROOT_BASE` 改为 `/`。

## 启用 Giscus 评论

基于 `templates/starlight-docs/` 创建的 Starlight 站点在 `src/components/Footer.astro` 中内置了随主题同步的 Giscus 评论组件。

1. 在 GitHub 仓库设置中启用 **Discussions**，并安装 [Giscus GitHub App](https://github.com/apps/giscus)。
2. 在 [giscus.app](https://giscus.app/) 生成配置参数。
3. 将参数提交到 `src/config/giscus.ts`，或在构建时通过环境变量传入：
   - `GISCUS_REPO`
   - `GISCUS_REPO_ID`
   - `GISCUS_CATEGORY`
   - `GISCUS_CATEGORY_ID`

当读者切换 Starlight 主题时，页脚会自动同步 Giscus 的 `light` / `dark` 主题。
