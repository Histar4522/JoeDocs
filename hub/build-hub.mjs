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
      themeBtn.setAttribute('aria-label', mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      themeBtn.querySelector('.theme-label').textContent = mode === 'dark' ? 'Light' : 'Dark';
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

function renderHeader({ rootBase, repoUrl }) {
  return `<header class="site-header">
  <div class="container header-inner">
    <div class="brand">
      <a class="brand-title" href="${escapeHtml(rootBase)}">
        <span class="brand-mark" aria-hidden="true">◆</span>
        <span>Documentation Hub</span>
      </a>
      <p class="brand-tagline">Framework-agnostic static docs, tutorials, and project guides.</p>
    </div>
    <nav class="header-actions" aria-label="Hub utilities">
      <a class="header-link" href="${escapeHtml(repoUrl)}" target="_blank" rel="noopener noreferrer">
        GitHub
      </a>
      <button id="theme-toggle" class="theme-toggle" type="button" aria-label="Toggle color theme">
        <span class="theme-icon" aria-hidden="true">◐</span>
        <span class="theme-label">Theme</span>
      </button>
    </nav>
  </div>
</header>`;
}

function renderIndexHtml({ sites, rootBase, repoUrl }) {
  const allTags = Array.from(
    new Set(sites.flatMap((site) => (Array.isArray(site.tags) ? site.tags : []))),
  ).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));

  const tagButtonsHtml = [
    `<button type="button" class="tag-pill is-active" data-tag="" aria-pressed="true">All</button>`,
    ...allTags.map(
      (tag) =>
        `<button type="button" class="tag-pill" data-tag="${escapeHtml(tag.toLowerCase())}" aria-pressed="false">${escapeHtml(tag)}</button>`,
    ),
  ].join('\n        ');

  const cardsHtml = sites
    .map((site) => {
      const siteUrl = site.url || `${rootBase}${site.slug}/`;
      const tags = Array.isArray(site.tags) ? site.tags : [];
      const links = Array.isArray(site.links) ? site.links : [];
      const tagsAttr = tags.map((t) => t.toLowerCase()).join(',');

      const frameworkBadge = site.framework
        ? `<span class="badge-framework">${escapeHtml(site.framework)}</span>`
        : '';

      const tagsListHtml =
        tags.length > 0
          ? `<div class="card-tags" aria-label="Tags">
          ${tags
            .map(
              (tag) =>
                `<button type="button" class="card-tag" data-filter-tag="${escapeHtml(tag.toLowerCase())}">#${escapeHtml(tag)}</button>`,
            )
            .join('\n          ')}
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
                  `<li><a href="${escapeHtml(resolveQuickLink(siteUrl, link.path))}">${escapeHtml(link.label)}</a></li>`,
              )
              .join('\n            ')}
          </ul>
        </div>`
          : '';

      return `<article class="site-card"
        data-title="${escapeHtml(site.title.toLowerCase())}"
        data-description="${escapeHtml(site.description.toLowerCase())}"
        data-tags="${escapeHtml(tagsAttr)}"
        data-framework="${escapeHtml((site.framework || '').toLowerCase())}">
        <div class="card-top">
          <h2 class="card-title">
            <a href="${escapeHtml(siteUrl)}">${escapeHtml(site.title)}</a>
          </h2>
          ${frameworkBadge}
        </div>
        <p class="card-description">${escapeHtml(site.description)}</p>
        ${tagsListHtml}
        ${linksHtml}
        <div class="card-footer">
          <a class="card-cta" href="${escapeHtml(siteUrl)}">
            Open documentation <span aria-hidden="true">→</span>
          </a>
        </div>
      </article>`;
    })
    .join('\n      ');

  const totalCount = sites.length;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Documentation Hub</title>
  <meta name="description" content="Central index of independent documentation sites, tutorials, and guides." />
  <link rel="stylesheet" href="${escapeHtml(rootBase)}styles.css" />
  ${THEME_INIT_SCRIPT}
</head>
<body>
  ${renderHeader({ rootBase, repoUrl })}

  <main class="container main-content">
    <section class="controls" aria-label="Search and filter documentation sites">
      <div class="search-row">
        <label class="sr-only" for="site-search">Search documentation sites</label>
        <div class="search-input-wrap">
          <span class="search-icon" aria-hidden="true">⌕</span>
          <input
            id="site-search"
            class="search-input"
            type="search"
            placeholder="Search sites by title, description, framework, or tag… (press /)"
            autocomplete="off"
          />
        </div>
        <div class="results-count" id="results-count" aria-live="polite">
          Showing ${totalCount} of ${totalCount} ${totalCount === 1 ? 'site' : 'sites'}
        </div>
      </div>

      ${
        allTags.length > 0
          ? `<div class="tag-filter-bar" role="group" aria-label="Filter by tag">
        ${tagButtonsHtml}
      </div>`
          : ''
      }
    </section>

    <section class="site-grid" id="site-grid" aria-label="Documentation sites">
      ${cardsHtml}
    </section>

    <div class="empty-state" id="empty-state" hidden>
      <p class="empty-title">No documentation sites match your filter.</p>
      <p class="empty-subtitle">Try clearing the search query or selecting a different tag.</p>
      <button type="button" class="btn-secondary" id="reset-filters">Reset filters</button>
    </div>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <span>Built automatically from sub-site <code>site.manifest.json</code> files.</span>
      <span>${totalCount} ${totalCount === 1 ? 'site' : 'sites'} indexed</span>
    </div>
  </footer>

  <script>
  (function () {
    ${THEME_TOGGLE_SCRIPT}

    var searchInput = document.getElementById('site-search');
    var tagButtons = Array.prototype.slice.call(document.querySelectorAll('.tag-pill'));
    var cardTagButtons = Array.prototype.slice.call(document.querySelectorAll('.card-tag'));
    var cards = Array.prototype.slice.call(document.querySelectorAll('.site-card'));
    var resultsCount = document.getElementById('results-count');
    var emptyState = document.getElementById('empty-state');
    var resetBtn = document.getElementById('reset-filters');
    var activeTag = '';

    function applyFilters() {
      var query = (searchInput ? searchInput.value : '').trim().toLowerCase();
      var visible = 0;

      cards.forEach(function (card) {
        var title = card.getAttribute('data-title') || '';
        var desc = card.getAttribute('data-description') || '';
        var tagsRaw = card.getAttribute('data-tags') || '';
        var framework = card.getAttribute('data-framework') || '';
        var tagList = tagsRaw ? tagsRaw.split(',') : [];

        var matchesTag = !activeTag || tagList.indexOf(activeTag) !== -1;
        var matchesQuery =
          !query ||
          title.indexOf(query) !== -1 ||
          desc.indexOf(query) !== -1 ||
          framework.indexOf(query) !== -1 ||
          tagsRaw.indexOf(query) !== -1;

        var show = matchesTag && matchesQuery;
        card.hidden = !show;
        if (show) visible += 1;
      });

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
      applyFilters();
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

    if (searchInput) {
      searchInput.addEventListener('input', applyFilters);
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (searchInput) searchInput.value = '';
        setActiveTag('');
      });
    }

    document.addEventListener('keydown', function (event) {
      if (
        event.key === '/' &&
        searchInput &&
        document.activeElement !== searchInput &&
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

function render404Html({ rootBase, repoUrl }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>404 — Page Not Found | Documentation Hub</title>
  <link rel="stylesheet" href="${escapeHtml(rootBase)}styles.css" />
  ${THEME_INIT_SCRIPT}
</head>
<body>
  ${renderHeader({ rootBase, repoUrl })}

  <main class="container not-found-wrap">
    <section class="not-found-card" aria-labelledby="not-found-heading">
      <p class="not-found-code">404</p>
      <h1 id="not-found-heading">Page not found</h1>
      <p class="not-found-message">
        The documentation page <code id="missing-path">/</code> does not exist or may have moved.
      </p>
      <div class="not-found-actions">
        <a class="btn-primary" href="${escapeHtml(rootBase)}">
          ← Back to Documentation Hub
        </a>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <span>Documentation Hub</span>
      <a href="${escapeHtml(rootBase)}">All Documentation Sites</a>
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
    process.env.HUB_REPO_URL || 'https://github.com/your-username/docs-hub';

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
  const notFoundHtml = render404Html({ rootBase, repoUrl });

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
