(function () {
  var scriptEl = document.currentScript;
  if (!scriptEl) return;

  var slug = scriptEl.getAttribute('data-slug') || '';
  var fallback = scriptEl.getAttribute('data-fallback') || 'en';
  var rawLanguages = scriptEl.getAttribute('data-languages') || fallback;
  var supported = rawLanguages
    .split(',')
    .map(function (s) {
      return s.trim();
    })
    .filter(Boolean);

  if (supported.length === 0) supported = [fallback];

  var UNSUPPORTED_MSG = 'This page does not exist in your preferred language.';

  function normalizeTag(tag) {
    return String(tag || '')
      .trim()
      .replace(/_/g, '-')
      .split('-')
      .filter(Boolean)
      .map(function (part, index) {
        if (index === 0) return part.toLowerCase();
        if (part.length === 4 && /^[a-zA-Z]{4}$/.test(part)) {
          return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
        }
        if (part.length === 2 && /^[a-zA-Z]{2}$/.test(part)) {
          return part.toUpperCase();
        }
        return part.toLowerCase();
      })
      .join('-');
  }

  function matchTag(preferred, list) {
    if (!preferred || !list.length) return null;
    var prefNorm = normalizeTag(preferred);
    var prefLower = prefNorm.toLowerCase();

    for (var i = 0; i < list.length; i++) {
      if (list[i].toLowerCase() === prefLower) return list[i];
    }

    if (prefLower === 'zh' || prefLower.indexOf('zh-') === 0) {
      var isTrad =
        prefLower === 'zh-tw' ||
        prefLower === 'zh-hk' ||
        prefLower === 'zh-mo' ||
        prefLower.indexOf('zh-hant') === 0;
      var isSimp =
        prefLower === 'zh' ||
        prefLower === 'zh-cn' ||
        prefLower === 'zh-sg' ||
        prefLower === 'zh-my' ||
        prefLower.indexOf('zh-hans') === 0;

      var candidates = isTrad
        ? ['zh-tw', 'zh-hant', 'zh-hk', 'zh-mo', 'zh']
        : isSimp
          ? ['zh-cn', 'zh-hans', 'zh-sg', 'zh']
          : ['zh-cn', 'zh-tw', 'zh'];

      for (var c = 0; c < candidates.length; c++) {
        for (var j = 0; j < list.length; j++) {
          if (list[j].toLowerCase() === candidates[c]) return list[j];
        }
      }
    }

    var prefBase = prefLower.split('-')[0];
    for (var k = 0; k < list.length; k++) {
      if (list[k].toLowerCase() === prefBase) return list[k];
    }
    for (var m = 0; m < list.length; m++) {
      if (list[m].toLowerCase().split('-')[0] === prefBase) return list[m];
    }
    return null;
  }

  function getBrowserPreferences() {
    var list = [];
    if (Array.isArray(navigator.languages)) {
      for (var i = 0; i < navigator.languages.length; i++) {
        if (navigator.languages[i]) list.push(navigator.languages[i]);
      }
    }
    if (navigator.language && list.indexOf(navigator.language) === -1) {
      list.push(navigator.language);
    }
    return list;
  }

  function resolve(preferredList) {
    for (var i = 0; i < preferredList.length; i++) {
      var hit = matchTag(preferredList[i], supported);
      if (hit) {
        return { lang: hit, isFallback: false, preferred: preferredList[i] };
      }
    }
    return {
      lang: fallback,
      isFallback: preferredList.length > 0,
      preferred: preferredList[0] || null,
    };
  }

  function findAlternateUrl(targetLang) {
    var targetLower = targetLang.toLowerCase();
    var targetBase = targetLower.split('-')[0];

    // 1. Check <link rel="alternate" hreflang="...">
    var links = document.querySelectorAll('link[rel="alternate"][hreflang]');
    for (var i = 0; i < links.length; i++) {
      var hl = (links[i].getAttribute('hreflang') || '').toLowerCase();
      if (hl === targetLower) return links[i].getAttribute('href');
    }

    // 2. Check Starlight language selector <select>
    var selects = document.querySelectorAll('starlight-lang-select select');
    for (var s = 0; s < selects.length; s++) {
      var options = selects[s].options;
      for (var o = 0; o < options.length; o++) {
        var opt = options[o];
        var val = opt.getAttribute('value') || '';
        if (!val) continue;
        // Starlight stores localized path as value; try matching via URL segment or option lang
        var lowerVal = val.toLowerCase();
        if (
          lowerVal.indexOf('/' + targetLower + '/') !== -1 ||
          lowerVal.indexOf('/' + targetBase + '/') !== -1
        ) {
          return val;
        }
      }
    }

    return null;
  }

  function injectStyles() {
    if (document.getElementById('joedocs-i18n-styles')) return;
    var style = document.createElement('style');
    style.id = 'joedocs-i18n-styles';
    style.textContent = [
      '.joedocs-lang-banner {',
      '  position: relative;',
      '  z-index: 50;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 12px;',
      '  padding: 10px 16px;',
      '  border-bottom: 1px solid #d97706;',
      '  background: #fef3c7;',
      '  color: #78350f;',
      '  font-family: "IBM Plex Sans", ui-sans-serif, system-ui, -apple-system, sans-serif;',
      '  font-size: 0.875rem;',
      '  line-height: 1.45;',
      '}',
      '@media (prefers-color-scheme: dark) {',
      '  :root:not([data-theme="light"]) .joedocs-lang-banner {',
      '    border-bottom-color: #b45309;',
      '    background: #2b2110;',
      '    color: #fde68a;',
      '  }',
      '}',
      ':root[data-theme="dark"] .joedocs-lang-banner {',
      '  border-bottom-color: #b45309;',
      '  background: #2b2110;',
      '  color: #fde68a;',
      '}',
      '.joedocs-lang-banner-text {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  align-items: baseline;',
      '  gap: 6px 12px;',
      '}',
      '.joedocs-lang-banner-detail {',
      '  opacity: 0.85;',
      '  font-size: 0.8125rem;',
      '}',
      '.joedocs-lang-banner-close {',
      '  flex-shrink: 0;',
      '  border: 1px solid currentColor;',
      '  border-radius: 4px;',
      '  background: transparent;',
      '  color: inherit;',
      '  padding: 2px 8px;',
      '  font-size: 0.75rem;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '  opacity: 0.8;',
      '}',
      '.joedocs-lang-banner-close:hover {',
      '  opacity: 1;',
      '}',
    ].join('\n');
    document.head.appendChild(style);
  }

  function showFallbackBanner(preferredLang, forced) {
    if (document.getElementById('joedocs-lang-banner')) return;

    var dismissKey = 'joedocs-lang-dismiss:' + slug + ':' + (preferredLang || 'none');
    if (!forced) {
      try {
        if (sessionStorage.getItem(dismissKey) === '1') return;
      } catch (e) {}
    }

    injectStyles();

    var banner = document.createElement('div');
    banner.id = 'joedocs-lang-banner';
    banner.className = 'joedocs-lang-banner';
    banner.setAttribute('role', 'alert');

    var textWrap = document.createElement('div');
    textWrap.className = 'joedocs-lang-banner-text';

    var strong = document.createElement('strong');
    strong.textContent = UNSUPPORTED_MSG;
    textWrap.appendChild(strong);

    if (preferredLang) {
      var detail = document.createElement('span');
      detail.className = 'joedocs-lang-banner-detail';
      detail.textContent =
        'Preferred: ' + preferredLang + ' · Fallback: ' + fallback;
      textWrap.appendChild(detail);
    }

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'joedocs-lang-banner-close';
    closeBtn.setAttribute('aria-label', 'Dismiss language notice');
    closeBtn.textContent = 'Dismiss';
    closeBtn.addEventListener('click', function () {
      banner.remove();
      try {
        sessionStorage.setItem(dismissKey, '1');
      } catch (e) {}
    });

    banner.appendChild(textWrap);
    banner.appendChild(closeBtn);

    var header = document.querySelector('header');
    if (header && header.parentNode) {
      header.parentNode.insertBefore(banner, header.nextSibling);
    } else if (document.body) {
      document.body.insertBefore(banner, document.body.firstChild);
    }
  }

  function run() {
    var params;
    try {
      params = new URLSearchParams(window.location.search);
    } catch (e) {
      return;
    }

    var forcedFallback = params.get('lang-fallback') === '1';
    var explicitLang = params.get('lang');
    var preferredFromQuery = params.get('preferred');

    if (forcedFallback) {
      showFallbackBanner(preferredFromQuery || explicitLang || '', true);
      return;
    }

    var preferredList = explicitLang
      ? [explicitLang]
      : getBrowserPreferences();

    var resolution = resolve(preferredList);
    if (resolution.isFallback) {
      showFallbackBanner(resolution.preferred, Boolean(explicitLang));
      return;
    }

    // If the resolved language is supported and differs from current <html lang>,
    // try navigating to the localized version on initial arrival (not after clicking
    // inside the same sub-site, so users can always switch back to fallback).
    var currentHtmlLang = document.documentElement.getAttribute('lang') || '';
    if (
      supported.length > 1 &&
      currentHtmlLang &&
      currentHtmlLang.toLowerCase() !== resolution.lang.toLowerCase()
    ) {
      var fromSameSite = false;
      try {
        if (document.referrer) {
          var refUrl = new URL(document.referrer);
          var rootBase = scriptEl.getAttribute('data-root-base') || '/';
          var sitePrefix = rootBase + slug + '/';
          if (
            refUrl.origin === window.location.origin &&
            refUrl.pathname.indexOf(sitePrefix) === 0
          ) {
            fromSameSite = true;
          }
        }
      } catch (e) {}

      var seenKey = 'joedocs-lang-routed:' + slug;
      var alreadyRouted = false;
      try {
        alreadyRouted = sessionStorage.getItem(seenKey) === '1';
      } catch (e) {}

      if (explicitLang || (!fromSameSite && !alreadyRouted)) {
        var altUrl = findAlternateUrl(resolution.lang);
        if (altUrl && altUrl !== window.location.pathname) {
          try {
            sessionStorage.setItem(seenKey, '1');
          } catch (e) {}
          window.location.replace(altUrl);
        }
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
