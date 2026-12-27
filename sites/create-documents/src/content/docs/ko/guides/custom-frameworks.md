---
title: 커스텀 프레임워크
description: JoeDocs에서 Vite, VitePress, Next.js 정적 내보내기 또는 일반 HTML/CSS 폴더를 호스팅합니다.
---

JoeDocs는 프레임워크에 구애받지 않습니다. 정적 파일을 출력하고 에셋 경로에서 `SITE_BASE`를 존중하는 모든 정적 사이트 생성기, 프론트엔드 번들러 또는 일반 HTML 폴더를 사용할 수 있습니다.

## 번들러 및 정적 생성기

프로젝트를 `sites/<slug>/`에 배치하세요(밑줄 `_` 대신 하이픈 `-` 권장). `sites/*` 바로 아래의 하위 사이트는 루트 npm 워크스페이스에 참여하므로 사이트별 `npm ci`나 `package-lock.json` 없이 공유 패키지가 루트 `node_modules/`에 호이스팅됩니다.

도구의 기본 경로로 `process.env.SITE_BASE || '/'`를 사용하도록 구성하세요.

### Vite (`vite.config.js`)

```js
import { defineConfig } from 'vite';

export default defineConfig({
  base: process.env.SITE_BASE || '/',
});
```

### Astro (`astro.config.mjs`)

```js
import { defineConfig } from 'astro/config';

export default defineConfig({
  base: process.env.SITE_BASE || '/',
});
```

### VitePress (`.vitepress/config.mjs`)

```js
export default {
  base: process.env.SITE_BASE || '/',
};
```

### Next.js 정적 내보내기 (`next.config.mjs`)

```js
const base = (process.env.SITE_BASE || '/').replace(/\/$/, '');

export default {
  output: 'export',
  basePath: base || undefined,
};
```

## 일반 정적 HTML 사이트

빌드 과정 없이 `index.html`, CSS, 클라이언트 스크립트만 있는 폴더의 경우:

1. `index.html` 내부에서 상대 경로(`./styles.css`, `./app.js`)를 사용하세요.
2. `site.manifest.json`에서 `outDir`을 `"."`, `buildCommand`를 `null`로 설정하세요.

```json
{
  "title": "My Static Guide",
  "slug": "my-static-guide",
  "description": "Zero-build interactive HTML and CSS documentation.",
  "outDir": ".",
  "buildCommand": null,
  "tags": ["html", "tutorial"],
  "framework": "Static HTML"
}
```
