---
title: 子站点清单
description: site.manifest.json 字段、slug 校验及注入环境变量参考。
---

`sites/` 内的每个子站点通过在根目录放置 `site.manifest.json` 文件进行注册。在 `npm run build` 期间，`scripts/build.mjs` 会递归扫描 `sites/`，在构建前校验所有清单，并将其聚合到 `hub/manifest.generated.json`。

## 清单字段

| 字段 | 必填 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `title` | 是 | `string` | — | 在 JoeDocs 卡片上显示的标题。 |
| `slug` | 是 | `string` | — | 全局唯一的 URL 片段（`^[a-z0-9_-]+$`；优先使用 `-` 而非 `_`）。 |
| `description` | 是 | `string` | — | 在 JoeDocs 索引页显示的简要说明。 |
| `outDir` | 是 | `string` | — | 子站点内的相对构建输出目录（`dist`、`build`、`out` 或 `.`）。 |
| `buildCommand` | 否 | `string \| null` | `"npm run build"` | 用于生成 `outDir` 的命令。纯静态 HTML 请设为 `null` 或 `""`。 |
| `installCommand` | 否 | `string \| null` | 自动检测 | 根 npm 工作区站点（`sites/*`）会自动跳过；独立站点仅在依赖缺失或过期时执行 `npm ci` / `npm install`。 |
| `tags` | 否 | `string[]` | `[]` | 用于 JoeDocs 搜索和筛选的主题标签。 |
| `framework` | 否 | `string \| null` | `null` | 用于搜索索引的可选框架标签。 |
| `icon` | 否 | `string \| null` | `"file-text"` | 内置图标名称（`book`、`file-text`、`compass`、`code`、`terminal`、`layers`、`rocket`、`box`、`globe`、`shield`、`wrench`）或相对路径/URL 图片。 |
| `languages` | 否 | `string[]` | `[fallbackLanguage]` | 该文档站点支持的 BCP 47 语言标签（例如 `["en", "zh-CN"]`）。 |
| `fallbackLanguage` | 否 | `string` | `"en"`（或 `languages[0]`） | 当访客首选语言不受支持时使用的 BCP 47 回退语言标签，必须包含在 `languages` 中。 |
| `links` | 否 | `{ label, path }[]` | `[]` | 卡片上的快速跳转链接，相对于 `/<slug>/` 解析。 |

## Slug 与路径规则

- Slug（以及子站点目录名）必须匹配 `^[a-z0-9_-]+$`，并在整个 `sites/` 目录树中唯一。推荐使用连字符（`-`）而非下划线（`_`），例如 `my-project-docs`。
- `outDir` 必须解析在子站点目录内部（禁止路径穿越）。
- 当 `outDir` 为 `"."` 时，`scripts/build.mjs` 会从 `dist/<slug>/` 中排除 `site.manifest.json`、`package.json`、`package-lock.json`、`node_modules`、`.git` 和 `.DS_Store`。

## 共享工作区依赖

JoeDocs 在根 `package.json` 中配置了 `"workspaces": ["sites/*"]`，所有子站点共享根目录 `node_modules/` 与单一 `package-lock.json` 中的依赖（如 `astro` 和 `@astrojs/starlight`）。

- 对于 `sites/*` 下的站点，请省略 `installCommand` 并避免创建单站点 `package-lock.json`。
- 在 `npm run build` 期间，若依赖已安装则会跳过单站点的 `npm ci`，仅在缺少工作区依赖时于根目录运行一次 `npm install`。
- 对于 `sites/*` 之外的嵌套/独立站点，仅在 `node_modules` 缺失或旧于 `package-lock.json` 时执行 `npm ci` / `npm install`。

## 注入的环境变量

在 `installCommand` 和 `buildCommand` 执行期间，每个子站点都会收到：

- `ROOT_BASE`：规范化后的根路径（`/` 或 `/JoeDocs/`）。
- `SITE_BASE`：子站点完整挂载路径（`/<slug>/` 或 `/JoeDocs/<slug>/`）。
- `SITE_SLUG`：已校验的 `slug` 字符串。
