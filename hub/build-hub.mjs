import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const FAVICON_DATA_URI =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"%3E%3Crect width="24" height="24" rx="5" fill="%230F766E"/%3E%3Cpath d="M6.5 7.5h5v9h-5zM13.5 7.5h4v4h-4zM13.5 13.5h4v3h-4z" fill="%23FFFFFF"/%3E%3C/svg%3E';

const ICON_BRAND = `<svg class="icon icon-brand" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="8" height="16" rx="1.5"/><rect x="13" y="4" width="8" height="7" rx="1.5"/><rect x="13" y="13" width="8" height="7" rx="1.5"/></svg>`;

const ICON_GITHUB = `<svg class="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>`;

const ICON_EXTERNAL = `<svg class="icon icon-external" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>`;

const ICON_SUN = `<svg class="icon icon-sun" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`;

const ICON_MOON = `<svg class="icon icon-moon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;

const ICON_SEARCH = `<svg class="icon search-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`;

const ICON_CLEAR = `<svg class="icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`;

const ICON_ARROW_RIGHT = `<svg class="icon icon-arrow" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`;

const ICON_ARROW_LEFT = `<svg class="icon icon-arrow-left" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>`;

const ICON_GRID = `<svg class="icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>`;

const ICON_LIST = `<svg class="icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/></svg>`;

const ICON_BOOK = `<svg class="icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>`;

const ICON_RESET = `<svg class="icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`;

/**
 * Normalize an optional base path into `/.../` (or `/` for root).
 * @param {string | undefined} raw
 * @returns {string}
 */
function normalizeRootBase(raw) {
  if (!raw || !raw.trim() || raw.trim() === '/') {
    return '/';
  }
  const cleaned = raw.trim().replace(/^\/+|\/+$/g, '');
  return cleaned ? `/${cleaned}/` : '/';
}

/**
 * Escape special HTML characters to prevent XSS in generated HTML.
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Resolve a sub-site quick-link relative to `/<rootBase><slug>/`.
 * @param {string} siteUrl
 * @param {string} linkPath
 * @returns {string}
 */
function resolveQuickLink(siteUrl, linkPath) {
  const clean = String(linkPath).replace(/^\/+/, '');
  return `${siteUrl}${clean}`;
}

/**
 * Shared inline theme initialization script to avoid light/dark flash on load.
 */
const THEME_INIT_SCRIPT = `<script>
(function () {
  try {
    var saved = localStorage.getItem('hub-theme');
    if (saved === 'light' || saved === 'dark') {
      document.documentElement.setAttribute('data-theme', saved);
    }
  } catch (e) {}
})();
</script>`;

/**
 * Shared client-side theme toggle script.
 */
const THEME_TOGGLE_SCRIPT = `
  var themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    function currentEffectiveTheme() {
      var explicit = document.documentElement.getAttribute('data-theme');
      if (explicit === 'light' || explicit === 'dark') return explicit;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    function syncThemeButton() {
      var mode = currentEffectiveTheme();
      var label = themeBtn.querySelector('.theme-label');
      themeBtn.setAttribute('data-effective-theme', mode);
      themeBtn.setAttribute('aria-label', mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      themeBtn.setAttribute('aria-pressed', mode === 'dark' ? 'true' : 'false');
      if (label) {
        label.textContent = mode === 'dark' ? 'Light' : 'Dark';
      }
    }
    syncThemeButton();
    themeBtn.addEventListener('click', function () {
      var next = currentEffectiveTheme() === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('hub-theme', next); } catch (e) {}
      syncThemeButton();
    });
  }
`;

function renderHeadTags({ title, description, rootBase }) {
  return `  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <meta name="theme-color" content="#F6F7F9" media="(prefers-color-scheme: light)" />
  <meta name="theme-color" content="#0B0F14" media="(prefers-color-scheme: dark)" />
  <link rel="icon" type="image/svg+xml" href="${FAVICON_DATA_URI}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" />
  <link rel="stylesheet" href="${escapeHtml(rootBase)}styles.css" />
  ${THEME_INIT_SCRIPT}`;
}

function renderHeader({ rootBase, repoUrl }) {
  return `<header class="site-header">
  <div class="container header-inner">
    <a class="skip-link" href="#main-content">Skip to content</a>
    <a class="brand-title" href="${escapeHtml(rootBase)}">
      <span class="brand-mark">${ICON_BRAND}</span>
      <span>JoeDocs</span>
    </a>
    <nav class="header-actions" aria-label="Hub utilities">
      <a class="header-link" href="${escapeHtml(repoUrl)}" target="_blank" rel="noopener noreferrer">
        ${ICON_GITHUB}
        <span>GitHub</span>
        ${ICON_EXTERNAL}
      </a>
      <button id="theme-toggle" class="theme-toggle" type="button" aria-label="Toggle color theme" aria-pressed="false">
        <span class="theme-icon-wrap" aria-hidden="true">${ICON_SUN}${ICON_MOON}</span>
        <span class="theme-label">Dark</span>
      </button>
    </nav>
  </div>
</header>`;
}

function renderIndexHtml({ sites, rootBase, repoUrl }) {
  const tagCounts = new Map();
  const frameworks = new Set();

  for (const site of sites) {
    if (site.framework) {
      frameworks.add(site.framework);
    }
    if (Array.isArray(site.tags)) {
      for (const rawTag of site.tags) {
        const key = rawTag.toLowerCase();
        const prev = tagCounts.get(key);
        tagCounts.set(key, {
          label: prev ? prev.label : rawTag,
          count: (prev ? prev.count : 0) + 1,
        });
      }
    }
  }

  const allTags = Array.from(tagCounts.entries())
    .sort((a, b) => a[1].label.localeCompare(b[1].label, undefined, { sensitivity: 'base' }))
    .map(([key, info]) => ({ key, label: info.label, count: info.count }));

  const totalCount = sites.length;
  const frameworkCount = frameworks.size;
  const topicCount = allTags.length;

  const tagButtonsHtml = [
    `<button type="button" class="tag-pill is-active" data-tag="" aria-pressed="true"><span>All</span><span class="tag-count">${totalCount}</span></button>`,
    ...allTags.map(
      (tag) =>
        `<button type="button" class="tag-pill" data-tag="${escapeHtml(tag.key)}" aria-pressed="false"><span>${escapeHtml(tag.label)}</span><span class="tag-count">${tag.count}</span></button>`,
    ),
  ].join('\n          ');

  const cardsHtml = sites
    .map((site) => {
      const siteUrl = site.url || `${rootBase}${site.slug}/`;
      const tags = Array.isArray(site.tags) ? site.tags : [];
      const links = Array.isArray(site.links) ? site.links : [];
      const tagsAttr = tags.map((t) => t.toLowerCase()).join(',');

      const frameworkBadge = site.framework
        ? `<span class="badge-framework">${escapeHtml(site.framework)}</span>`
        : '<span class="badge-framework">Static</span>';

      const tagsListHtml =
        tags.length > 0
          ? `<div class="card-tags" aria-label="Topics">
            ${tags
              .map(
                (tag) =>
                  `<button type="button" class="card-tag" data-filter-tag="${escapeHtml(tag.toLowerCase())}" aria-pressed="false">#${escapeHtml(tag)}</button>`,
              )
              .join('\n            ')}
          </div>`
          : '';

      const linksHtml =
        links.length > 0
          ? `<div class="card-links">
            <span class="card-links-label">Quick links</span>
            <ul>
              ${links
                .map(
                  (link) =>
                    `<li><a href="${escapeHtml(resolveQuickLink(siteUrl, link.path))}"><span>${escapeHtml(link.label)}</span>${ICON_ARROW_RIGHT}</a></li>`,
                )
                .join('\n              ')}
            </ul>
          </div>`
          : '';

      return `<article class="site-card"
        data-title="${escapeHtml(site.title.toLowerCase())}"
        data-description="${escapeHtml(site.description.toLowerCase())}"
        data-tags="${escapeHtml(tagsAttr)}"
        data-framework="${escapeHtml((site.framework || '').toLowerCase())}"
        data-slug="${escapeHtml(site.slug.toLowerCase())}">
        <div class="card-main">
          <div class="card-meta">
            ${frameworkBadge}
            <code class="card-path">${escapeHtml(siteUrl)}</code>
          </div>
          <h2 class="card-title">
            <a href="${escapeHtml(siteUrl)}">${escapeHtml(site.title)}</a>
          </h2>
          <p class="card-description">${escapeHtml(site.description)}</p>
          ${tagsListHtml}
        </div>
        <div class="card-aside">
          ${linksHtml}
          <div class="card-footer">
            <a class="card-cta" href="${escapeHtml(siteUrl)}">
              <span>Open docs</span>
              ${ICON_ARROW_RIGHT}
            </a>
          </div>
        </div>
      </article>`;
    })
    .join('\n      ');

  const suggestTagsHtml =
    allTags.length > 0
      ? `<div class="empty-suggestions">
          <span class="empty-suggestions-label">Browse by topic:</span>
          <div class="empty-suggestions-list">
            ${allTags
              .slice(0, 6)
              .map(
                (tag) =>
                  `<button type="button" class="suggest-tag" data-suggest-tag="${escapeHtml(tag.key)}">#${escapeHtml(tag.label)}</button>`,
              )
              .join('\n            ')}
          </div>
        </div>`
      : '';

  return `<!doctype html>
<html lang="en">
<head>
${renderHeadTags({
  title: 'JoeDocs',
  description: 'JoeDocs — Central index of independent documentation sites, tutorials, and guides.',
  rootBase,
})}
</head>
<body>
  ${renderHeader({ rootBase, repoUrl })}

  <main id="main-content" class="container main-content">
    <section class="hero-band" aria-labelledby="hub-heading">
      <div class="hero-copy">
        <h1 id="hub-heading" class="hero-title">JoeDocs</h1>
        <p class="hero-lead">
          Framework-agnostic static docs, tutorials, and guides built from independent sub-sites.
        </p>
      </div>
      <dl class="metrics-strip" aria-label="Hub summary">
        <div class="metric-item">
          <dt>Sites</dt>
          <dd>${totalCount}</dd>
        </div>
        <div class="metric-item">
          <dt>Frameworks</dt>
          <dd>${frameworkCount}</dd>
        </div>
        <div class="metric-item">
          <dt>Topics</dt>
          <dd>${topicCount}</dd>
        </div>
      </dl>
    </section>

    <section class="toolbar" aria-label="Search and filter documentation sites">
      <div class="search-bar">
        <label class="sr-only" for="site-search">Search documentation sites</label>
        <div class="search-input-wrap">
          ${ICON_SEARCH}
          <input
            id="site-search"
            class="search-input"
            type="search"
            placeholder="Search docs by title, framework, or topic"
            autocomplete="off"
          />
          <button type="button" id="clear-search" class="search-clear" aria-label="Clear search" hidden>
            ${ICON_CLEAR}
          </button>
          <kbd class="search-kbd" aria-hidden="true">/</kbd>
        </div>
      </div>

      ${
        allTags.length > 0
          ? `<div class="toolbar-filters">
        <div class="tag-filter-bar" role="group" aria-label="Filter by topic">
          ${tagButtonsHtml}
        </div>
      </div>`
          : ''
      }

      <div class="toolbar-meta">
        <div class="toolbar-status">
          <span class="results-count" id="results-count" aria-live="polite">
            Showing ${totalCount} of ${totalCount} ${totalCount === 1 ? 'site' : 'sites'}
          </span>
          <button type="button" id="toolbar-reset" class="toolbar-reset" hidden>
            Clear filters
          </button>
        </div>
        <div class="view-toggle" role="group" aria-label="Layout view">
          <button type="button" id="view-grid" class="view-btn is-active" data-view="grid" aria-pressed="true" aria-label="Grid view">
            ${ICON_GRID}
            <span>Grid</span>
          </button>
          <button type="button" id="view-list" class="view-btn" data-view="list" aria-pressed="false" aria-label="List view">
            ${ICON_LIST}
            <span>List</span>
          </button>
        </div>
      </div>
    </section>

    <section class="site-grid${totalCount === 1 ? ' is-single' : ''}" id="site-grid" aria-label="Documentation sites">
      ${cardsHtml}
    </section>

    <div class="empty-state" id="empty-state" hidden>
      <div class="empty-icon">${ICON_BOOK}</div>
      <h2 class="empty-title">No matching documentation sites</h2>
      <p class="empty-subtitle">Try clearing your search query or choosing a different topic.</p>
      <button type="button" class="btn-primary" id="reset-filters">
        ${ICON_RESET}
        <span>Reset filters</span>
      </button>
      ${suggestTagsHtml}
    </div>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <span>Generated from sub-site <code>site.manifest.json</code> files.</span>
      <span class="footer-count">${totalCount} ${totalCount === 1 ? 'site' : 'sites'} indexed</span>
    </div>
  </footer>

  <script>
  (function () {
    ${THEME_TOGGLE_SCRIPT}

    var searchInput = document.getElementById('site-search');
    var clearSearchBtn = document.getElementById('clear-search');
    var toolbarResetBtn = document.getElementById('toolbar-reset');
    var tagButtons = Array.prototype.slice.call(document.querySelectorAll('.tag-pill'));
    var cardTagButtons = Array.prototype.slice.call(document.querySelectorAll('.card-tag'));
    var suggestButtons = Array.prototype.slice.call(document.querySelectorAll('.suggest-tag'));
    var cards = Array.prototype.slice.call(document.querySelectorAll('.site-card'));
    var siteGrid = document.getElementById('site-grid');
    var viewButtons = Array.prototype.slice.call(document.querySelectorAll('.view-btn'));
    var resultsCount = document.getElementById('results-count');
    var emptyState = document.getElementById('empty-state');
    var resetBtn = document.getElementById('reset-filters');
    var activeTag = '';

    function applyFilters() {
      var rawQuery = searchInput ? searchInput.value : '';
      var query = rawQuery.trim().toLowerCase();
      var visible = 0;

      cards.forEach(function (card) {
        var title = card.getAttribute('data-title') || '';
        var desc = card.getAttribute('data-description') || '';
        var tagsRaw = card.getAttribute('data-tags') || '';
        var framework = card.getAttribute('data-framework') || '';
        var slug = card.getAttribute('data-slug') || '';
        var tagList = tagsRaw ? tagsRaw.split(',') : [];

        var matchesTag = !activeTag || tagList.indexOf(activeTag) !== -1;
        var matchesQuery =
          !query ||
          title.indexOf(query) !== -1 ||
          desc.indexOf(query) !== -1 ||
          framework.indexOf(query) !== -1 ||
          slug.indexOf(query) !== -1 ||
          tagsRaw.indexOf(query) !== -1;

        var show = matchesTag && matchesQuery;
        card.hidden = !show;
        if (show) visible += 1;
      });

      if (clearSearchBtn) {
        clearSearchBtn.hidden = rawQuery.length === 0;
      }

      if (toolbarResetBtn) {
        toolbarResetBtn.hidden = query.length === 0 && activeTag === '';
      }

      if (resultsCount) {
        var noun = cards.length === 1 ? 'site' : 'sites';
        resultsCount.textContent = 'Showing ' + visible + ' of ' + cards.length + ' ' + noun;
      }

      if (emptyState) {
        emptyState.hidden = visible !== 0 || cards.length === 0;
      }
    }

    function setActiveTag(nextTag) {
      activeTag = nextTag;
      tagButtons.forEach(function (btn) {
        var isMatch = (btn.getAttribute('data-tag') || '') === activeTag;
        btn.classList.toggle('is-active', isMatch);
        btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
      });
      cardTagButtons.forEach(function (btn) {
        var isMatch = activeTag !== '' && (btn.getAttribute('data-filter-tag') || '') === activeTag;
        btn.classList.toggle('is-active', isMatch);
        btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
      });
      applyFilters();
    }

    function resetAllFilters() {
      if (searchInput) searchInput.value = '';
      setActiveTag('');
    }

    tagButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tag = btn.getAttribute('data-tag') || '';
        setActiveTag(tag === activeTag && tag !== '' ? '' : tag);
      });
    });

    cardTagButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tag = btn.getAttribute('data-filter-tag') || '';
        setActiveTag(tag === activeTag ? '' : tag);
      });
    });

    suggestButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tag = btn.getAttribute('data-suggest-tag') || '';
        if (searchInput) searchInput.value = '';
        setActiveTag(tag);
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyFilters);
      searchInput.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
          if (searchInput.value) {
            searchInput.value = '';
            applyFilters();
          } else {
            searchInput.blur();
          }
        }
      });
    }

    if (clearSearchBtn) {
      clearSearchBtn.addEventListener('click', function () {
        if (searchInput) {
          searchInput.value = '';
          searchInput.focus();
        }
        applyFilters();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', resetAllFilters);
    }

    if (toolbarResetBtn) {
      toolbarResetBtn.addEventListener('click', resetAllFilters);
    }

    function setViewMode(mode) {
      var isList = mode === 'list';
      if (siteGrid) {
        siteGrid.classList.toggle('is-list', isList);
      }
      viewButtons.forEach(function (btn) {
        var match = btn.getAttribute('data-view') === (isList ? 'list' : 'grid');
        btn.classList.toggle('is-active', match);
        btn.setAttribute('aria-pressed', match ? 'true' : 'false');
      });
      try {
        localStorage.setItem('hub-view', isList ? 'list' : 'grid');
      } catch (e) {}
    }

    try {
      var savedView = localStorage.getItem('hub-view');
      if (savedView === 'list' || savedView === 'grid') {
        setViewMode(savedView);
      }
    } catch (e) {}

    viewButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setViewMode(btn.getAttribute('data-view') || 'grid');
      });
    });

    document.addEventListener('keydown', function (event) {
      if (
        event.key === '/' &&
        searchInput &&
        document.activeElement !== searchInput &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)
      ) {
        event.preventDefault();
        searchInput.focus();
      }
    });
  })();
  </script>
</body>
</html>
`;
}

function render404Html({ sites, rootBase, repoUrl }) {
  const quickSiteLinksHtml =
    sites.length > 0
      ? `<div class="not-found-sites">
        <p class="not-found-sites-label">Available documentation</p>
        <ul class="not-found-sites-list">
          ${sites
            .map((site) => {
              const siteUrl = site.url || `${rootBase}${site.slug}/`;
              return `<li>
            <a href="${escapeHtml(siteUrl)}">
              <span>${escapeHtml(site.title)}</span>
              ${ICON_ARROW_RIGHT}
            </a>
          </li>`;
            })
            .join('\n          ')}
        </ul>
      </div>`
      : '';

  return `<!doctype html>
<html lang="en">
<head>
${renderHeadTags({
  title: '404 — Page Not Found | JoeDocs',
  description: 'The requested documentation page could not be found.',
  rootBase,
})}
</head>
<body>
  ${renderHeader({ rootBase, repoUrl })}

  <main id="main-content" class="container not-found-wrap">
    <section class="not-found-card" aria-labelledby="not-found-heading">
      <p class="not-found-code">404</p>
      <h1 id="not-found-heading">Page not found</h1>
      <p class="not-found-message">
        The documentation page <code id="missing-path">/</code> does not exist or may have moved.
      </p>
      <div class="not-found-actions">
        <a class="btn-primary" href="${escapeHtml(rootBase)}">
          ${ICON_ARROW_LEFT}
          <span>Return to JoeDocs</span>
        </a>
      </div>
      ${quickSiteLinksHtml}
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <span>JoeDocs</span>
      <a class="footer-link" href="${escapeHtml(rootBase)}">All documentation sites</a>
    </div>
  </footer>

  <script>
  (function () {
    ${THEME_TOGGLE_SCRIPT}
    var pathEl = document.getElementById('missing-path');
    if (pathEl && window.location && window.location.pathname) {
      pathEl.textContent = window.location.pathname;
    }
  })();
  </script>
</body>
</html>
`;
}

/**
 * Generate dist/index.html, dist/404.html, and copy dist/styles.css.
 * @param {object} [options]
 * @param {string} [options.rootDir]
 * @param {string} [options.distDir]
 * @param {string} [options.manifestPath]
 * @param {string} [options.rootBase]
 */
export async function buildHub(options = {}) {
  const rootDir = options.rootDir || path.resolve(__dirname, '..');
  const distDir = options.distDir || path.join(rootDir, 'dist');
  const manifestPath =
    options.manifestPath || path.join(rootDir, 'hub', 'manifest.generated.json');
  const rootBase = normalizeRootBase(options.rootBase ?? process.env.ROOT_BASE);
  const repoUrl =
    process.env.HUB_REPO_URL || 'https://github.com/Histar4522/JoeDocs';

  if (!existsSync(manifestPath)) {
    throw new Error(
      `Generated manifest not found at ${manifestPath}. Run "npm run build" first.`,
    );
  }

  const sites = JSON.parse(readFileSync(manifestPath, 'utf8'));
  if (!Array.isArray(sites)) {
    throw new Error(`Invalid manifest format in ${manifestPath}: expected an array.`);
  }

  mkdirSync(distDir, { recursive: true });

  const cssSrc = path.join(__dirname, 'styles.css');
  const cssDest = path.join(distDir, 'styles.css');
  copyFileSync(cssSrc, cssDest);

  const indexHtml = renderIndexHtml({ sites, rootBase, repoUrl });
  const notFoundHtml = render404Html({ sites, rootBase, repoUrl });

  writeFileSync(path.join(distDir, 'index.html'), indexHtml, 'utf8');
  writeFileSync(path.join(distDir, '404.html'), notFoundHtml, 'utf8');

  console.log(
    `[hub] Generated dist/index.html, dist/404.html, and dist/styles.css (${sites.length} site(s))`,
  );
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(__filename);

if (isMain) {
  buildHub().catch((err) => {
    console.error(`[hub] ERROR: ${err.message}`);
    process.exit(1);
  });
}
