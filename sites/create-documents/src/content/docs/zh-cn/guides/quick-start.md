---
title: 快速开始
description: 使用 Astro Starlight 模板在 JoeDocs 中创建并发布新的文档站点。
---

JoeDocs 会自动发现 `sites/` 下包含 `site.manifest.json` 的每个目录，对其进行独立构建，并挂载到 `/<slug>/`。

## 1. 复制 Starlight 启动模板

将 `templates/starlight-docs/` 复制到 `sites/` 下的一个新目录，目录名使用项目的 URL slug（推荐使用连字符 `-` 而非下划线 `_`，例如 `my-project-docs`）：

```sh
cp -r templates/starlight-docs sites/my-project-docs
```

`sites/` 下的所有直接子目录都通过根 npm 工作区（`"workspaces": ["sites/*"]`）共享依赖。请勿提交单站点的 `package-lock.json`——模板中的 `astro` 和 `@astrojs/starlight` 已从根目录 `node_modules/` 共享。如果为站点 `package.json` 添加了新依赖，请在仓库根目录执行一次 `npm install`（若缺少依赖，`npm run build` 也会自动运行它）。

## 2. 配置 `site.manifest.json`

编辑 `sites/my-project-docs/site.manifest.json`，填入站点元数据：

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

打开 `sites/my-project-docs/astro.config.mjs`，设置 `title`、`description` 和 `sidebar` 项，同时保持 `base: process.env.SITE_BASE || '/'` 与 `trailingSlash: 'always'` 不变：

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

## 4. 编写 Markdown 或 MDX 页面

在 `sites/my-project-docs/src/content/docs/` 下添加页面。在 hero 按钮与 Markdown 链接中使用相对路径（如 `guides/getting-started/`），以确保在任何 `SITE_BASE` 下都能正确解析。

## 5. 本地构建并预览

在仓库根目录运行：

```sh
npm run build
npm run preview
```

打开输出的本地 URL 并确认：

- `/` 在 **JoeDocs** 中显示你的新卡片，且搜索和主题筛选正常。
- `/<your-slug>/` 正确渲染站点，所有样式、脚本和资源均已加载。
- 顶部导航栏中的 **All docs** 可返回 JoeDocs 首页。
