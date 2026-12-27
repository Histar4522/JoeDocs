---
title: 빠른 시작
description: Astro Starlight 템플릿을 사용하여 JoeDocs에 새 문서 사이트를 만들고 게시합니다.
---

JoeDocs는 `sites/` 내부에서 `site.manifest.json`이 포함된 모든 폴더를 자동으로 찾아 개별 빌드한 뒤 `/<slug>/` 경로에 마운트합니다.

## 1. Starlight 시작 템플릿 복사

`templates/starlight-docs/`를 `sites/` 아래에 프로젝트 URL 슬러그 이름의 새 디렉터리로 복사하세요(밑줄 `_` 대신 하이픈 `-` 권장, 예: `my-project-docs`).

```sh
cp -r templates/starlight-docs sites/my-project-docs
```

`sites/` 바로 아래의 모든 하위 디렉터리는 루트 npm 워크스페이스(`"workspaces": ["sites/*"]`)를 통해 의존성을 공유합니다. 사이트별 `package-lock.json`을 커밋하지 마세요. 템플릿의 `astro`와 `@astrojs/starlight` 패키지는 이미 루트 `node_modules/`에서 공유됩니다. 사이트의 `package.json`에 새 의존성을 추가했다면 저장소 루트에서 `npm install`을 한 번 실행하세요(또는 누락된 경우 `npm run build`가 자동으로 실행합니다).

## 2. `site.manifest.json` 구성

`sites/my-project-docs/site.manifest.json`에 사이트 메타데이터를 입력하세요.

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

## 3. `astro.config.mjs` 업데이트

`sites/my-project-docs/astro.config.mjs`를 열고 `base: process.env.SITE_BASE || '/'`와 `trailingSlash: 'always'`를 유지한 채 `title`, `description`, `sidebar` 항목을 설정하세요.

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

## 4. Markdown 또는 MDX 페이지 작성

`sites/my-project-docs/src/content/docs/` 아래에 페이지를 추가하세요. 어떤 `SITE_BASE`에서도 올바르게 해석되도록 히어로 액션과 Markdown 링크에는 상대 경로(예: `guides/getting-started/`)를 사용하세요.

## 5. 로컬에서 빌드 및 미리보기

저장소 루트에서 다음 명령을 실행하세요.

```sh
npm run build
npm run preview
```

출력된 로컬 URL을 열고 다음 사항을 확인하세요.

- `/`에 새 카드가 **JoeDocs**에 표시되며 검색 및 주제 필터가 정상 작동하는지 확인합니다.
- `/<your-slug>/`에서 모든 스타일, 스크립트 및 에셋이 로드되는지 확인합니다.
- 상단 내비게이션 바의 **All docs**를 클릭하면 JoeDocs 인덱스로 돌아가는지 확인합니다.
