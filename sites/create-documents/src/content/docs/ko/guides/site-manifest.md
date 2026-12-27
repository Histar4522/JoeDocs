---
title: 하위 사이트 매니페스트
description: site.manifest.json 필드, 슬러그 검증 및 주입되는 환경 변수 레퍼런스입니다.
---

`sites/` 내부의 모든 하위 사이트는 루트에 `site.manifest.json` 파일을 배치해 등록합니다. `npm run build` 실행 중 `scripts/build.mjs`는 `sites/`를 재귀적으로 스캔하고, 빌드 전에 모든 매니페스트를 검증한 뒤 `hub/manifest.generated.json`으로 집계합니다.

## 매니페스트 필드

| 필드 | 필수 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- | --- |
| `title` | 예 | `string` | — | JoeDocs 카드에 표시되는 제목. |
| `slug` | 예 | `string` | — | 전역적으로 고유한 URL 세그먼트(`^[a-z0-9_-]+$`, `_`보다 `-` 권장). |
| `description` | 예 | `string` | — | JoeDocs 인덱스에 표시되는 간단한 요약. |
| `outDir` | 예 | `string` | — | 하위 사이트 내부의 상대 빌드 출력 폴더(`dist`, `build`, `out`, `.`). |
| `buildCommand` | 아니오 | `string \| null` | `"npm run build"` | `outDir`을 생성하는 명령어. 일반 정적 HTML의 경우 `null` 또는 `""`. |
| `installCommand` | 아니오 | `string \| null` | 자동 감지 | 루트 npm 워크스페이스 사이트(`sites/*`)에서는 건너뜁니다. 독립 사이트에서는 의존성이 없거나 오래된 경우에만 `npm ci` / `npm install`을 실행합니다. |
| `tags` | 아니오 | `string[]` | `[]` | JoeDocs 검색 및 필터링에 사용되는 주제 태그. |
| `framework` | 아니오 | `string \| null` | `null` | 검색용으로 인덱싱되는 선택적 프레임워크 라벨. |
| `icon` | 아니오 | `string \| null` | `"file-text"` | 기본 제공 아이콘 이름(`book`, `file-text`, `compass`, `code`, `terminal`, `layers`, `rocket`, `box`, `globe`, `shield`, `wrench`) 또는 이미지 경로/URL. |
| `languages` | 아니오 | `string[]` | `[fallbackLanguage]` | 이 문서 사이트가 지원하는 BCP 47 언어 태그(예: `["en", "zh-CN"]`). |
| `fallbackLanguage` | 아니오 | `string` | `"en"`(또는 `languages[0]`) | 선호 언어가 지원되지 않을 때 표시되는 BCP 47 대체 언어 태그. `languages`에 포함되어야 합니다. |
| `links` | 아니오 | `{ label, path }[]` | `[]` | 카드에 표시되는 빠른 이동 링크(`/<slug>/` 기준 상대 경로). |

## 슬러그 및 경로 규칙

- 슬러그(및 폴더명)는 `^[a-z0-9_-]+$` 패턴과 일치해야 하며 `sites/` 전체에서 고유해야 합니다. `my_project_docs` 대신 `my-project-docs`와 같은 하이픈 형식을 권장합니다.
- `outDir`은 하위 사이트 폴더 내부로 해석되어야 합니다(상위 디렉터리 접근은 거부됩니다).
- `outDir`이 `"."`인 경우 `scripts/build.mjs`는 `site.manifest.json`, `package.json`, `package-lock.json`, `node_modules`, `.git`, `.DS_Store`를 `dist/<slug>/`에서 제외합니다.

## 공유 워크스페이스 의존성

JoeDocs는 루트 `package.json`에 `"workspaces": ["sites/*"]`를 구성하여 모든 하위 사이트가 루트 `node_modules/` 및 단일 `package-lock.json`의 공유 패키지(`astro`, `@astrojs/starlight` 등)를 재사용합니다.

- `sites/*` 아래에서는 `installCommand`를 생략하고 사이트별 `package-lock.json` 파일을 만들지 마세요.
- `npm run build`는 의존성이 이미 설치된 경우 사이트별 `npm ci`를 건너뛰고, 누락된 패키지가 있을 때만 루트에서 `npm install`을 한 번 실행합니다.
- `sites/*` 외부의 중첩/독립 사이트에서는 `node_modules`가 없거나 `package-lock.json`보다 오래된 경우에만 `npm ci` / `npm install`을 실행합니다.

## 주입되는 환경 변수

`installCommand`와 `buildCommand` 모두 실행 시 각 하위 사이트에 다음 변수가 전달됩니다.

- `ROOT_BASE`: 정규화된 루트 경로(`/` 또는 `/JoeDocs/`).
- `SITE_BASE`: 하위 사이트가 마운트된 전체 하위 경로(`/<slug>/` 또는 `/JoeDocs/<slug>/`).
- `SITE_SLUG`: 검증된 `slug` 문자열.
