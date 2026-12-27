---
title: 배포 및 Giscus
description: ROOT_BASE를 사용해 JoeDocs를 GitHub Pages에 배포하고 Giscus 댓글을 구성합니다.
---

JoeDocs에는 `master` 브랜치에 푸시할 때마다 모든 하위 사이트를 빌드해 `dist/`를 GitHub Pages에 게시하는 `.github/workflows/deploy.yml` GitHub Actions 워크플로가 포함되어 있습니다.

## `/JoeDocs/` 아래에서 호스팅(GitHub Pages 하위 경로)

`https://Histar4522.github.io/JoeDocs/`에서 호스팅할 때는 다음 조건을 충족하기 위해 `ROOT_BASE`가 `/JoeDocs/`여야 합니다.

- 중앙 허브 링크와 `styles.css`가 `/JoeDocs/` 아래에서 해석됩니다.
- 모든 하위 사이트가 `SITE_BASE=/JoeDocs/<slug>/`를 받습니다.
- 허브로 돌아가기 링크(`process.env.ROOT_BASE || '/'`)가 `/JoeDocs/`를 가리킵니다.

`.github/workflows/deploy.yml`은 `ROOT_BASE: /JoeDocs/`와 `HUB_REPO_URL`을 자동으로 설정합니다. 푸시 전에 로컬에서 동일한 하위 경로 빌드를 테스트하려면:

```sh
# macOS / Linux
ROOT_BASE=/JoeDocs/ npm run build

# Windows PowerShell
$env:ROOT_BASE='/JoeDocs/'; npm run build; Remove-Item Env:ROOT_BASE
```

사용자 지정 도메인이나 `<user>.github.io` 루트 저장소로 이동하는 경우 `ROOT_BASE`를 `/`로 변경하세요.

## Giscus 댓글 활성화

`templates/starlight-docs/`로 생성한 Starlight 사이트는 `src/components/Footer.astro`에 테마 동기화 Giscus 댓글 컴포넌트를 포함하고 있습니다.

1. GitHub 저장소 설정에서 **Discussions**를 활성화하고 [Giscus GitHub App](https://github.com/apps/giscus)을 설치하세요.
2. [giscus.app](https://giscus.app/)에서 설정 값을 생성하세요.
3. 설정 값을 `src/config/giscus.ts`에 커밋하거나 빌드 시 환경 변수로 제공하세요:
   - `GISCUS_REPO`
   - `GISCUS_REPO_ID`
   - `GISCUS_CATEGORY`
   - `GISCUS_CATEGORY_ID`

독자가 Starlight 테마 전환기를 클릭하면 푸터가 Giscus의 `light` / `dark` 테마를 자동으로 동기화합니다.
