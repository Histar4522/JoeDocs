/**
 * Shared i18n configuration, validation, language matching, and hub translations.
 */

export const HUB_LANGUAGES = ['en', 'es', 'fr', 'ja', 'ko', 'zh-CN', 'zh-TW'];
export const HUB_FALLBACK_LANGUAGE = 'en';

export const UNSUPPORTED_LANG_MESSAGE =
  'This page does not exist in your preferred language.';

/**
 * BCP 47-inspired language tag validator.
 * Matches tags like `en`, `es`, `fr`, `ja`, `ko`, `zh-CN`, `zh-TW`, `zh-Hans`, `pt-BR`.
 */
export const LANGUAGE_TAG_PATTERN = /^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/;

export const LANGUAGE_LABELS = {
  en: 'English',
  es: 'Español',
  fr: 'Français',
  ja: '日本語',
  ko: '한국어',
  'zh-CN': '简体中文',
  'zh-TW': '繁體中文',
};

/**
 * Return a human-readable native label for a BCP 47 language tag.
 * Falls back to `Intl.DisplayNames` when available, then the tag itself.
 * @param {string} tag
 * @returns {string}
 */
export function getLanguageLabel(tag) {
  const normalized = normalizeLanguageTag(tag);
  if (LANGUAGE_LABELS[normalized]) {
    return LANGUAGE_LABELS[normalized];
  }
  try {
    const display = new Intl.DisplayNames([normalized], { type: 'language' });
    const name = display.of(normalized);
    if (name) return name;
  } catch {
    // Ignore Intl errors for unusual tags
  }
  return normalized;
}

/**
 * Validate a language tag string.
 * @param {unknown} tag
 * @returns {boolean}
 */
export function isValidLanguageTag(tag) {
  if (typeof tag !== 'string') return false;
  const trimmed = tag.trim();
  return trimmed.length > 0 && LANGUAGE_TAG_PATTERN.test(trimmed);
}

/**
 * Canonicalize BCP 47 language tag casing:
 * - primary language subtag: lowercase (`en`, `zh`)
 * - 4-letter script subtag: Titlecase (`Hans`, `Hant`)
 * - 2-letter region subtag: UPPERCASE (`CN`, `TW`, `US`)
 * - other subtags: lowercase
 * @param {string} tag
 * @returns {string}
 */
export function normalizeLanguageTag(tag) {
  return String(tag)
    .trim()
    .replace(/_/g, '-')
    .split('-')
    .filter(Boolean)
    .map((part, index) => {
      if (index === 0) return part.toLowerCase();
      if (part.length === 4 && /^[a-zA-Z]{4}$/.test(part)) {
        return part[0].toUpperCase() + part.slice(1).toLowerCase();
      }
      if (part.length === 2 && /^[a-zA-Z]{2}$/.test(part)) {
        return part.toUpperCase();
      }
      return part.toLowerCase();
    })
    .join('-');
}

/**
 * Match a single preferred language tag against a list of supported tags.
 * Returns the matched tag from `supported` or `null`.
 * @param {string} preferred
 * @param {string[]} supported
 * @returns {string | null}
 */
export function matchLanguageTag(preferred, supported) {
  if (!preferred || !Array.isArray(supported) || supported.length === 0) {
    return null;
  }

  const prefNorm = normalizeLanguageTag(preferred);
  const prefLower = prefNorm.toLowerCase();

  // 1. Exact case-insensitive match
  for (const tag of supported) {
    if (tag.toLowerCase() === prefLower) return tag;
  }

  // 2. Chinese script / region normalization
  if (prefLower === 'zh' || prefLower.startsWith('zh-')) {
    const isTraditional =
      prefLower === 'zh-tw' ||
      prefLower === 'zh-hk' ||
      prefLower === 'zh-mo' ||
      prefLower.startsWith('zh-hant');
    const isSimplified =
      prefLower === 'zh' ||
      prefLower === 'zh-cn' ||
      prefLower === 'zh-sg' ||
      prefLower === 'zh-my' ||
      prefLower.startsWith('zh-hans');

    const candidates = isTraditional
      ? ['zh-tw', 'zh-hant', 'zh-hk', 'zh-mo', 'zh']
      : isSimplified
        ? ['zh-cn', 'zh-hans', 'zh-sg', 'zh']
        : ['zh-cn', 'zh-tw', 'zh'];

    for (const candidate of candidates) {
      const hit = supported.find((t) => t.toLowerCase() === candidate);
      if (hit) return hit;
    }
  }

  // 3. Base language match (e.g. `es-MX` -> `es`, `fr-CA` -> `fr`)
  const prefBase = prefLower.split('-')[0];
  const baseExact = supported.find((t) => t.toLowerCase() === prefBase);
  if (baseExact) return baseExact;

  // 4. Reverse prefix match (e.g. `en` -> `en-US` if only `en-US` is supported)
  const prefixHit = supported.find(
    (t) => t.toLowerCase().split('-')[0] === prefBase,
  );
  if (prefixHit) return prefixHit;

  return null;
}

/**
 * Resolve the effective language from an ordered list of preferred tags.
 * @param {string[]} preferredList
 * @param {string[]} supported
 * @param {string} fallback
 * @returns {{ lang: string, isFallback: boolean, preferredLang: string | null }}
 */
export function resolveLanguage(preferredList, supported, fallback) {
  const list = Array.isArray(preferredList)
    ? preferredList.filter((item) => typeof item === 'string' && item.trim())
    : [];

  for (const preferred of list) {
    const matched = matchLanguageTag(preferred, supported);
    if (matched) {
      return { lang: matched, isFallback: false, preferredLang: preferred.trim() };
    }
  }

  return {
    lang: fallback,
    isFallback: list.length > 0,
    preferredLang: list[0] ? list[0].trim() : null,
  };
}

/**
 * Complete UI translations for the JoeDocs hub (index.html & 404.html).
 */
export const HUB_TRANSLATIONS = {
  en: {
    siteTitle: 'JoeDocs',
    metaDescription:
      'JoeDocs — Central index of independent documentation sites, tutorials, and guides.',
    skipToContent: 'Skip to content',
    navAriaLabel: 'Hub utilities',
    languageLabel: 'Language',
    themeDark: 'Dark',
    themeLight: 'Light',
    themeToggleAria: 'Toggle color theme',
    switchToLightAria: 'Switch to light mode',
    switchToDarkAria: 'Switch to dark mode',
    heroLead:
      'Framework-agnostic static docs, tutorials, and guides built from independent sub-sites.',
    searchSectionAria: 'Search documentation sites',
    searchLabel: 'Search documentation sites',
    searchPlaceholder: 'Search docs by title or topic',
    clearSearchAria: 'Clear search',
    clearSearchButton: 'Clear search',
    showingResults: 'Showing {visible} of {total} {noun}',
    siteSingular: 'site',
    sitePlural: 'sites',
    layoutViewAria: 'Layout view',
    viewGrid: 'Grid',
    viewGridAria: 'Grid view',
    viewList: 'List',
    viewListAria: 'List view',
    quickLinks: 'Quick links',
    openDocs: 'Open docs',
    languagesAria: 'Supported languages',
    fallbackBadgeTitle: 'Fallback language',
    emptyTitle: 'No matching documentation sites',
    emptySubtitle: 'Try clearing your search query to view all indexed sites.',
    resetSearch: 'Reset search',
    unsupportedBanner: UNSUPPORTED_LANG_MESSAGE,
    unsupportedDetail: 'Preferred: {preferred} · Showing fallback: {fallback}',
    dismissBannerAria: 'Dismiss language notice',
    notFoundTitle: '404 — Page Not Found | JoeDocs',
    notFoundMetaDescription: 'The requested documentation page could not be found.',
    notFoundHeading: 'Page not found',
    notFoundMessagePrefix: 'The documentation page',
    notFoundMessageSuffix: 'does not exist or may have moved.',
    returnHome: 'Return to JoeDocs',
    availableDocs: 'Available documentation',
    redirectingFallback: 'Redirecting to fallback language…',
  },
  es: {
    siteTitle: 'JoeDocs',
    metaDescription:
      'JoeDocs — Índice central de sitios de documentación independientes, tutoriales y guías.',
    skipToContent: 'Saltar al contenido',
    navAriaLabel: 'Utilidades del portal',
    languageLabel: 'Idioma',
    themeDark: 'Oscuro',
    themeLight: 'Claro',
    themeToggleAria: 'Cambiar tema de color',
    switchToLightAria: 'Cambiar a modo claro',
    switchToDarkAria: 'Cambiar a modo oscuro',
    heroLead:
      'Documentación estática, tutoriales y guías agnósticas al framework creadas desde subsitios independientes.',
    searchSectionAria: 'Buscar sitios de documentación',
    searchLabel: 'Buscar sitios de documentación',
    searchPlaceholder: 'Buscar documentación por título o tema',
    clearSearchAria: 'Borrar búsqueda',
    clearSearchButton: 'Borrar búsqueda',
    showingResults: 'Mostrando {visible} de {total} {noun}',
    siteSingular: 'sitio',
    sitePlural: 'sitios',
    layoutViewAria: 'Vista de diseño',
    viewGrid: 'Cuadrícula',
    viewGridAria: 'Vista de cuadrícula',
    viewList: 'Lista',
    viewListAria: 'Vista de lista',
    quickLinks: 'Enlaces rápidos',
    openDocs: 'Abrir docs',
    languagesAria: 'Idiomas compatibles',
    fallbackBadgeTitle: 'Idioma de respaldo',
    emptyTitle: 'No hay sitios de documentación que coincidan',
    emptySubtitle: 'Intenta borrar tu búsqueda para ver todos los sitios indexados.',
    resetSearch: 'Restablecer búsqueda',
    unsupportedBanner: UNSUPPORTED_LANG_MESSAGE,
    unsupportedDetail: 'Preferido: {preferred} · Mostrando respaldo: {fallback}',
    dismissBannerAria: 'Cerrar aviso de idioma',
    notFoundTitle: '404 — Página no encontrada | JoeDocs',
    notFoundMetaDescription: 'No se pudo encontrar la página de documentación solicitada.',
    notFoundHeading: 'Página no encontrada',
    notFoundMessagePrefix: 'La página de documentación',
    notFoundMessageSuffix: 'no existe o es posible que se haya movido.',
    returnHome: 'Volver a JoeDocs',
    availableDocs: 'Documentación disponible',
    redirectingFallback: 'Redirigiendo al idioma de respaldo…',
  },
  fr: {
    siteTitle: 'JoeDocs',
    metaDescription:
      'JoeDocs — Index central des sites de documentation indépendants, tutoriels et guides.',
    skipToContent: 'Aller au contenu',
    navAriaLabel: 'Utilitaires du portail',
    languageLabel: 'Langue',
    themeDark: 'Sombre',
    themeLight: 'Clair',
    themeToggleAria: 'Changer le thème de couleur',
    switchToLightAria: 'Passer en mode clair',
    switchToDarkAria: 'Passer en mode sombre',
    heroLead:
      'Documentation statique, tutoriels et guides indépendants du framework, construits à partir de sous-sites autonomes.',
    searchSectionAria: 'Rechercher des sites de documentation',
    searchLabel: 'Rechercher des sites de documentation',
    searchPlaceholder: 'Rechercher par titre ou sujet',
    clearSearchAria: 'Effacer la recherche',
    clearSearchButton: 'Effacer la recherche',
    showingResults: 'Affichage de {visible} sur {total} {noun}',
    siteSingular: 'site',
    sitePlural: 'sites',
    layoutViewAria: "Mode d'affichage",
    viewGrid: 'Grille',
    viewGridAria: 'Vue en grille',
    viewList: 'Liste',
    viewListAria: 'Vue en liste',
    quickLinks: 'Liens rapides',
    openDocs: 'Ouvrir la doc',
    languagesAria: 'Langues prises en charge',
    fallbackBadgeTitle: 'Langue de secours',
    emptyTitle: 'Aucun site de documentation correspondant',
    emptySubtitle: 'Essayez d’effacer votre recherche pour afficher tous les sites indexés.',
    resetSearch: 'Réinitialiser la recherche',
    unsupportedBanner: UNSUPPORTED_LANG_MESSAGE,
    unsupportedDetail: 'Préférée : {preferred} · Affichage de secours : {fallback}',
    dismissBannerAria: 'Fermer l’avis de langue',
    notFoundTitle: '404 — Page introuvable | JoeDocs',
    notFoundMetaDescription: 'La page de documentation demandée est introuvable.',
    notFoundHeading: 'Page introuvable',
    notFoundMessagePrefix: 'La page de documentation',
    notFoundMessageSuffix: "n'existe pas ou a peut-être été déplacée.",
    returnHome: 'Retour à JoeDocs',
    availableDocs: 'Documentation disponible',
    redirectingFallback: 'Redirection vers la langue de secours…',
  },
  ja: {
    siteTitle: 'JoeDocs',
    metaDescription:
      'JoeDocs — 独立したドキュメントサイト、チュートリアル、ガイドの中央インデックス。',
    skipToContent: 'コンテンツへスキップ',
    navAriaLabel: 'ハブユーティリティ',
    languageLabel: '言語',
    themeDark: 'ダーク',
    themeLight: 'ライト',
    themeToggleAria: 'カラーテーマを切り替え',
    switchToLightAria: 'ライトモードに切り替え',
    switchToDarkAria: 'ダークモードに切り替え',
    heroLead:
      '独立したサブサイトから構築された、フレームワーク非依存の静的ドキュメント・チュートリアル・ガイド集。',
    searchSectionAria: 'ドキュメントサイトを検索',
    searchLabel: 'ドキュメントサイトを検索',
    searchPlaceholder: 'タイトルまたはトピックで検索',
    clearSearchAria: '検索をクリア',
    clearSearchButton: '検索をクリア',
    showingResults: '{total} 件中 {visible} 件を表示',
    siteSingular: 'サイト',
    sitePlural: 'サイト',
    layoutViewAria: 'レイアウト表示',
    viewGrid: 'グリッド',
    viewGridAria: 'グリッド表示',
    viewList: 'リスト',
    viewListAria: 'リスト表示',
    quickLinks: 'クイックリンク',
    openDocs: 'ドキュメントを開く',
    languagesAria: '対応言語',
    fallbackBadgeTitle: 'フォールバック言語',
    emptyTitle: '一致するドキュメントサイトが見つかりません',
    emptySubtitle: '検索条件をクリアしてすべてのサイトを表示してください。',
    resetSearch: '検索をリセット',
    unsupportedBanner: UNSUPPORTED_LANG_MESSAGE,
    unsupportedDetail: '優先言語: {preferred} · フォールバック表示: {fallback}',
    dismissBannerAria: '言語通知を閉じる',
    notFoundTitle: '404 — ページが見つかりません | JoeDocs',
    notFoundMetaDescription: '要求されたドキュメントページは見つかりませんでした。',
    notFoundHeading: 'ページが見つかりません',
    notFoundMessagePrefix: 'ドキュメントページ',
    notFoundMessageSuffix: 'は存在しないか、移動した可能性があります。',
    returnHome: 'JoeDocs に戻る',
    availableDocs: '利用可能なドキュメント',
    redirectingFallback: 'フォールバック言語へリダイレクトしています…',
  },
  ko: {
    siteTitle: 'JoeDocs',
    metaDescription:
      'JoeDocs — 독립 문서 사이트, 튜토리얼 및 가이드의 중앙 인덱스.',
    skipToContent: '본문으로 건너뛰기',
    navAriaLabel: '허브 유틸리티',
    languageLabel: '언어',
    themeDark: '다크',
    themeLight: '라이트',
    themeToggleAria: '색상 테마 전환',
    switchToLightAria: '라이트 모드로 전환',
    switchToDarkAria: '다크 모드로 전환',
    heroLead:
      '독립적인 하위 사이트로 구축된 프레임워크 독립적 정적 문서, 튜토리얼 및 가이드입니다.',
    searchSectionAria: '문서 사이트 검색',
    searchLabel: '문서 사이트 검색',
    searchPlaceholder: '제목 또는 주제로 문서 검색',
    clearSearchAria: '검색어 지우기',
    clearSearchButton: '검색어 지우기',
    showingResults: '총 {total}개 중 {visible}개 표시',
    siteSingular: '사이트',
    sitePlural: '사이트',
    layoutViewAria: '레이아웃 보기',
    viewGrid: '그리드',
    viewGridAria: '그리드 보기',
    viewList: '목록',
    viewListAria: '목록 보기',
    quickLinks: '빠른 링크',
    openDocs: '문서 열기',
    languagesAria: '지원 언어',
    fallbackBadgeTitle: '대체 언어',
    emptyTitle: '일치하는 문서 사이트가 없습니다',
    emptySubtitle: '검색어를 지워서 모든 인덱싱된 사이트를 확인해 보세요.',
    resetSearch: '검색 초기화',
    unsupportedBanner: UNSUPPORTED_LANG_MESSAGE,
    unsupportedDetail: '선호 언어: {preferred} · 대체 언어 표시: {fallback}',
    dismissBannerAria: '언어 알림 닫기',
    notFoundTitle: '404 — 페이지를 찾을 수 없습니다 | JoeDocs',
    notFoundMetaDescription: '요청한 문서 페이지를 찾을 수 없습니다.',
    notFoundHeading: '페이지를 찾을 수 없습니다',
    notFoundMessagePrefix: '문서 페이지',
    notFoundMessageSuffix: '이(가) 존재하지 않거나 이동되었을 수 있습니다.',
    returnHome: 'JoeDocs로 돌아가기',
    availableDocs: '사용 가능한 문서',
    redirectingFallback: '대체 언어로 이동하는 중…',
  },
  'zh-CN': {
    siteTitle: 'JoeDocs',
    metaDescription:
      'JoeDocs — 独立文档站点、教程与指南的集中索引。',
    skipToContent: '跳至正文',
    navAriaLabel: '门户工具',
    languageLabel: '语言',
    themeDark: '深色',
    themeLight: '浅色',
    themeToggleAria: '切换颜色主题',
    switchToLightAria: '切换到浅色模式',
    switchToDarkAria: '切换到深色模式',
    heroLead:
      '由独立子站点构建的框架无关静态文档、教程与指南中心。',
    searchSectionAria: '搜索文档站点',
    searchLabel: '搜索文档站点',
    searchPlaceholder: '按标题或主题搜索文档',
    clearSearchAria: '清除搜索',
    clearSearchButton: '清除搜索',
    showingResults: '显示 {total} 个{noun}中的 {visible} 个',
    siteSingular: '站点',
    sitePlural: '站点',
    layoutViewAria: '布局视图',
    viewGrid: '网格',
    viewGridAria: '网格视图',
    viewList: '列表',
    viewListAria: '列表视图',
    quickLinks: '快速链接',
    openDocs: '打开文档',
    languagesAria: '支持的语言',
    fallbackBadgeTitle: '回退语言',
    emptyTitle: '没有匹配的文档站点',
    emptySubtitle: '请尝试清除搜索词以查看所有已索引的站点。',
    resetSearch: '重置搜索',
    unsupportedBanner: UNSUPPORTED_LANG_MESSAGE,
    unsupportedDetail: '首选语言：{preferred} · 当前回退语言：{fallback}',
    dismissBannerAria: '关闭语言提示',
    notFoundTitle: '404 — 页面未找到 | JoeDocs',
    notFoundMetaDescription: '未找到所请求的文档页面。',
    notFoundHeading: '页面未找到',
    notFoundMessagePrefix: '文档页面',
    notFoundMessageSuffix: '不存在或可能已被移动。',
    returnHome: '返回 JoeDocs',
    availableDocs: '可用文档',
    redirectingFallback: '正在跳转至回退语言…',
  },
  'zh-TW': {
    siteTitle: 'JoeDocs',
    metaDescription:
      'JoeDocs — 獨立文件站點、教學與指南的集中索引。',
    skipToContent: '跳至內容',
    navAriaLabel: '入口工具',
    languageLabel: '語言',
    themeDark: '深色',
    themeLight: '淺色',
    themeToggleAria: '切換色彩主題',
    switchToLightAria: '切換至淺色模式',
    switchToDarkAria: '切換至深色模式',
    heroLead:
      '由獨立子站點建構的框架無關靜態文件、教學與指南中心。',
    searchSectionAria: '搜尋文件站點',
    searchLabel: '搜尋文件站點',
    searchPlaceholder: '依標題或主題搜尋文件',
    clearSearchAria: '清除搜尋',
    clearSearchButton: '清除搜尋',
    showingResults: '顯示 {total} 個{noun}中的 {visible} 個',
    siteSingular: '站點',
    sitePlural: '站點',
    layoutViewAria: '版面檢視',
    viewGrid: '格狀',
    viewGridAria: '格狀檢視',
    viewList: '清單',
    viewListAria: '清單檢視',
    quickLinks: '快速連結',
    openDocs: '開啟文件',
    languagesAria: '支援的語言',
    fallbackBadgeTitle: '備援語言',
    emptyTitle: '沒有符合的文件站點',
    emptySubtitle: '請嘗試清除搜尋字詞以檢視所有已索引的站點。',
    resetSearch: '重設搜尋',
    unsupportedBanner: UNSUPPORTED_LANG_MESSAGE,
    unsupportedDetail: '偏好語言：{preferred} · 目前備援語言：{fallback}',
    dismissBannerAria: '關閉語言提示',
    notFoundTitle: '404 — 找不到頁面 | JoeDocs',
    notFoundMetaDescription: '找不到所要求的文件頁面。',
    notFoundHeading: '找不到頁面',
    notFoundMessagePrefix: '文件頁面',
    notFoundMessageSuffix: '不存在或可能已被移動。',
    returnHome: '返回 JoeDocs',
    availableDocs: '可用文件',
    redirectingFallback: '正在重新導向至備援語言…',
  },
};
