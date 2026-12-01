import './style.css';

/* global __ROOT_BASE__, __SITE_BASE__ */
const rootBase = typeof __ROOT_BASE__ === 'string' ? __ROOT_BASE__ : '/';
const siteBase = typeof __SITE_BASE__ === 'string' ? __SITE_BASE__ : '/';

const backLink = document.getElementById('back-to-hub');
if (backLink) {
  backLink.setAttribute('href', rootBase);
}

const activeSiteBaseEl = document.getElementById('active-site-base');
if (activeSiteBaseEl) {
  activeSiteBaseEl.textContent = siteBase;
}

const rootInput = document.getElementById('input-root-base');
const slugInput = document.getElementById('input-slug');
const outSiteBase = document.getElementById('out-site-base');
const outDistPath = document.getElementById('out-dist-path');
const outUrl = document.getElementById('out-url');

function normalizeRoot(raw) {
  const trimmed = (raw || '').trim();
  if (!trimmed || trimmed === '/') return '/';
  const cleaned = trimmed.replace(/^\/+|\/+$/g, '');
  return cleaned ? `/${cleaned}/` : '/';
}

function sanitizeSlug(raw) {
  const cleaned = (raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'my-site';
}

function updatePreview() {
  const normalizedRoot = normalizeRoot(rootInput ? rootInput.value : '/');
  const slug = sanitizeSlug(slugInput ? slugInput.value : 'example-custom-page');
  const computedBase = `${normalizedRoot}${slug}/`;

  if (outSiteBase) outSiteBase.textContent = computedBase;
  if (outDistPath) outDistPath.textContent = `dist/${slug}/`;
  if (outUrl) outUrl.textContent = computedBase;
}

if (rootInput) {
  rootInput.value = rootBase;
  rootInput.addEventListener('input', updatePreview);
}
if (slugInput) {
  slugInput.addEventListener('input', updatePreview);
}

updatePreview();
