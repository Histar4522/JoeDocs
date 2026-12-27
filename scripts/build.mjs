import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildHub } from '../hub/build-hub.mjs';
import {
  HUB_FALLBACK_LANGUAGE,
  isValidLanguageTag,
  normalizeLanguageTag,
} from '../hub/i18n.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SITES_DIR = path.join(ROOT_DIR, 'sites');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const MANIFEST_OUT = path.join(ROOT_DIR, 'hub', 'manifest.generated.json');

const IGNORED_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  '.astro',
  '.next',
]);

const STATIC_ROOT_EXCLUDES = new Set([
  'site.manifest.json',
  'package.json',
  'package-lock.json',
  'node_modules',
  '.git',
  '.DS_Store',
]);

const SLUG_PATTERN = /^[a-z0-9_-]+$/;

/**
 * Load workspace directory matchers from root `package.json`.
 * @returns {(siteDir: string) => boolean}
 */
function loadWorkspaceMatcher() {
  const rootPkgPath = path.join(ROOT_DIR, 'package.json');
  if (!existsSync(rootPkgPath)) {
    return () => false;
  }

  let rootPkg;
  try {
    rootPkg = JSON.parse(readFileSync(rootPkgPath, 'utf8'));
  } catch {
    return () => false;
  }

  const rawPatterns = Array.isArray(rootPkg.workspaces)
    ? rootPkg.workspaces
    : Array.isArray(rootPkg.workspaces?.packages)
      ? rootPkg.workspaces.packages
      : [];

  const matchers = rawPatterns
    .filter((pattern) => typeof pattern === 'string' && pattern.trim() && !pattern.startsWith('!'))
    .map((pattern) => {
      const normalized = pattern.trim().replace(/\\/g, '/').replace(/\/+$/, '');
      const regexSource = normalized
        .split('/')
        .map((segment) =>
          segment === '**'
            ? '.*'
            : segment
                .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
                .replace(/\*/g, '[^/]+'),
        )
        .join('/');
      return new RegExp(`^${regexSource}$`);
    });

  if (matchers.length === 0) {
    return () => false;
  }

  return (siteDir) => {
    const rel = path.relative(ROOT_DIR, siteDir).replace(/\\/g, '/');
    return matchers.some((re) => re.test(rel));
  };
}

/**
 * Check whether a site's declared npm dependencies already exist in `node_modules`
 * between `siteDir` and `stopDir`.
 * @param {string} siteDir
 * @param {string} stopDir
 * @returns {boolean}
 */
function areDependenciesInstalled(siteDir, stopDir) {
  const pkgPath = path.join(siteDir, 'package.json');
  if (!existsSync(pkgPath)) {
    return true;
  }

  let pkg;
  try {
    pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  } catch {
    return false;
  }

  if (stopDir === siteDir) {
    const lockPath = path.join(siteDir, 'package-lock.json');
    const installedLockPath = path.join(siteDir, 'node_modules', '.package-lock.json');
    if (existsSync(lockPath)) {
      if (!existsSync(installedLockPath)) {
        return false;
      }
      if (statSync(lockPath).mtimeMs > statSync(installedLockPath).mtimeMs) {
        return false;
      }
    }
  }

  const depNames = [
    ...Object.keys(pkg.dependencies ?? {}),
    ...Object.keys(pkg.devDependencies ?? {}),
  ];

  const resolvedStop = path.resolve(stopDir);
  for (const depName of depNames) {
    const depSegments = depName.split('/');
    let current = path.resolve(siteDir);
    let found = false;

    while (true) {
      if (existsSync(path.join(current, 'node_modules', ...depSegments, 'package.json'))) {
        found = true;
        break;
      }
      if (current === resolvedStop) {
        break;
      }
      const parent = path.dirname(current);
      if (parent === current) {
        break;
      }
      current = parent;
    }

    if (!found) {
      return false;
    }
  }

  return true;
}

/**
 * Normalize an optional ROOT_BASE path into `/.../` (or `/` for root deployment).
 * @param {string | undefined} raw
 * @returns {string}
 */
export function normalizeRootBase(raw) {
  if (!raw || !raw.trim() || raw.trim() === '/') {
    return '/';
  }
  const cleaned = raw.trim().replace(/^\/+|\/+$/g, '');
  return cleaned ? `/${cleaned}/` : '/';
}

/**
 * Recursively discover sub-site directories containing `site.manifest.json`.
 * Stops recursing once a manifest is found in a directory.
 * @param {string} dir
 * @returns {string[]}
 */
function discoverSites(dir) {
  if (!existsSync(dir)) {
    return [];
  }

  const manifestFile = path.join(dir, 'site.manifest.json');
  if (existsSync(manifestFile)) {
    return [dir];
  }

  const results = [];
  const entries = readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  );

  for (const entry of entries) {
    if (!entry.isDirectory() || IGNORED_DIRS.has(entry.name)) {
      continue;
    }
    results.push(...discoverSites(path.join(dir, entry.name)));
  }

  return results;
}

/**
 * Ensure a value is a non-empty string.
 * @param {unknown} value
 * @param {string} fieldName
 * @param {string} manifestPath
 * @returns {string}
 */
function requireNonEmptyString(value, fieldName, manifestPath) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(
      `Invalid "${fieldName}" in ${manifestPath}: expected a non-empty string.`,
    );
  }
  return value.trim();
}

/**
 * Resolve optional command fields (`buildCommand` or `installCommand`).
 * @param {unknown} raw
 * @param {string} fieldName
 * @param {string | null} defaultValue
 * @param {string} manifestPath
 * @returns {string | null}
 */
function normalizeOptionalCommand(raw, fieldName, defaultValue, manifestPath) {
  if (raw === undefined) {
    return defaultValue;
  }
  if (raw === null) {
    return null;
  }
  if (typeof raw !== 'string') {
    throw new Error(
      `Invalid "${fieldName}" in ${manifestPath}: expected a string, null, or omitted.`,
    );
  }
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Parse and validate a sub-site's `site.manifest.json`.
 * @param {string} siteDir
 * @param {Map<string, string>} seenSlugs
 * @param {(siteDir: string) => boolean} isWorkspaceSite
 */
function loadAndValidateManifest(siteDir, seenSlugs, isWorkspaceSite) {
  const manifestPath = path.join(siteDir, 'site.manifest.json');
  let raw;
  try {
    raw = JSON.parse(readFileSync(manifestPath, 'utf8'));
  } catch (err) {
    throw new Error(
      `Failed to parse JSON in ${manifestPath}: ${err.message}`,
    );
  }

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error(`Invalid manifest in ${manifestPath}: expected a JSON object.`);
  }

  const title = requireNonEmptyString(raw.title, 'title', manifestPath);
  const slug = requireNonEmptyString(raw.slug, 'slug', manifestPath);
  const description = requireNonEmptyString(
    raw.description,
    'description',
    manifestPath,
  );
  const outDir = requireNonEmptyString(raw.outDir, 'outDir', manifestPath);

  if (!SLUG_PATTERN.test(slug)) {
    throw new Error(
      `Invalid slug "${slug}" in ${manifestPath}: must match ^[a-z0-9_-]+$.`,
    );
  }
  if (slug.includes('_')) {
    console.warn(
      `[build] Note: slug "${slug}" in ${manifestPath} uses "_"; prefer "-" (kebab-case) for sub-site slugs.`,
    );
  }

  const existingSiteDir = seenSlugs.get(slug);
  if (existingSiteDir) {
    throw new Error(
      `Duplicate slug "${slug}" found in ${manifestPath} and ${path.join(existingSiteDir, 'site.manifest.json')}. Slugs must be globally unique.`,
    );
  }
  seenSlugs.set(slug, siteDir);

  const resolvedOutDir = path.resolve(siteDir, outDir);
  const relOut = path.relative(siteDir, resolvedOutDir);
  if (relOut.startsWith('..') || path.isAbsolute(relOut)) {
    throw new Error(
      `Invalid "outDir" ("${outDir}") in ${manifestPath}: output directory must stay inside ${siteDir}.`,
    );
  }

  const hasPackageLock = existsSync(path.join(siteDir, 'package-lock.json'));
  const hasPackageJson = existsSync(path.join(siteDir, 'package.json'));
  const workspaceManaged = hasPackageJson && isWorkspaceSite(siteDir);
  const hasExplicitInstall = raw.installCommand !== undefined;
  const defaultInstall = workspaceManaged
    ? null
    : hasPackageLock
      ? 'npm ci'
      : hasPackageJson
        ? 'npm install'
        : null;

  const installCommand = normalizeOptionalCommand(
    raw.installCommand,
    'installCommand',
    defaultInstall,
    manifestPath,
  );
  const buildCommand = normalizeOptionalCommand(
    raw.buildCommand,
    'buildCommand',
    'npm run build',
    manifestPath,
  );

  let tags = [];
  if (raw.tags !== undefined) {
    if (
      !Array.isArray(raw.tags) ||
      raw.tags.some((t) => typeof t !== 'string' || !t.trim())
    ) {
      throw new Error(
        `Invalid "tags" in ${manifestPath}: expected an array of non-empty strings.`,
      );
    }
    tags = raw.tags.map((t) => t.trim());
  }

  let framework = null;
  if (raw.framework !== undefined && raw.framework !== null) {
    if (typeof raw.framework !== 'string') {
      throw new Error(
        `Invalid "framework" in ${manifestPath}: expected a string.`,
      );
    }
    framework = raw.framework.trim() || null;
  }

  let icon = null;
  if (raw.icon !== undefined && raw.icon !== null) {
    if (typeof raw.icon !== 'string') {
      throw new Error(
        `Invalid "icon" in ${manifestPath}: expected a string.`,
      );
    }
    icon = raw.icon.trim() || null;
  }

  let links = [];
  if (raw.links !== undefined) {
    if (!Array.isArray(raw.links)) {
      throw new Error(`Invalid "links" in ${manifestPath}: expected an array.`);
    }
    links = raw.links.map((item, idx) => {
      if (!item || typeof item !== 'object') {
        throw new Error(
          `Invalid "links[${idx}]" in ${manifestPath}: expected an object with label and path.`,
        );
      }
      const label = requireNonEmptyString(
        item.label,
        `links[${idx}].label`,
        manifestPath,
      );
      const linkPath = requireNonEmptyString(
        item.path,
        `links[${idx}].path`,
        manifestPath,
      );
      return { label, path: linkPath };
    });
  }

  let fallbackLanguage = null;
  if (raw.fallbackLanguage !== undefined && raw.fallbackLanguage !== null) {
    if (!isValidLanguageTag(raw.fallbackLanguage)) {
      throw new Error(
        `Invalid "fallbackLanguage" ("${raw.fallbackLanguage}") in ${manifestPath}: expected a valid BCP 47 language tag (e.g. "en", "zh-CN").`,
      );
    }
    fallbackLanguage = normalizeLanguageTag(raw.fallbackLanguage);
  }

  let languages = null;
  if (raw.languages !== undefined) {
    if (!Array.isArray(raw.languages) || raw.languages.length === 0) {
      throw new Error(
        `Invalid "languages" in ${manifestPath}: expected a non-empty array of BCP 47 language tags.`,
      );
    }
    const seen = new Set();
    languages = [];
    for (const entry of raw.languages) {
      if (!isValidLanguageTag(entry)) {
        throw new Error(
          `Invalid language tag "${entry}" in "languages" (${manifestPath}): expected a valid BCP 47 language tag (e.g. "en", "es", "zh-CN").`,
        );
      }
      const norm = normalizeLanguageTag(entry);
      const key = norm.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        languages.push(norm);
      }
    }
  }

  if (!fallbackLanguage) {
    fallbackLanguage = languages ? languages[0] : HUB_FALLBACK_LANGUAGE;
  }
  if (!languages) {
    languages = [fallbackLanguage];
  } else {
    const hasFallback = languages.some(
      (tag) => tag.toLowerCase() === fallbackLanguage.toLowerCase(),
    );
    if (!hasFallback) {
      throw new Error(
        `Invalid "fallbackLanguage" ("${fallbackLanguage}") in ${manifestPath}: must be included in "languages" (${JSON.stringify(languages)}).`,
      );
    }
  }

  return {
    title,
    slug,
    description,
    outDir,
    resolvedOutDir,
    installCommand,
    hasExplicitInstall,
    workspaceManaged,
    buildCommand,
    tags,
    framework,
    icon,
    links,
    languages,
    fallbackLanguage,
    siteDir,
  };
}

/**
 * Recursively inject the shared JoeDocs i18n client script into built HTML files
 * for a sub-site (skipping meta-refresh redirect stubs and already-tagged pages).
 * @param {string} dir
 * @param {object} meta
 * @param {string} meta.rootBase
 * @param {string} meta.slug
 * @param {string[]} meta.languages
 * @param {string} meta.fallbackLanguage
 */
function injectI18nScript(dir, { rootBase, slug, languages, fallbackLanguage }) {
  const entries = readdirSync(dir, { withFileTypes: true });
  const escapeAttr = (value) =>
    String(value)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  const scriptTag = `<script src="${escapeAttr(`${rootBase}i18n.js`)}" data-slug="${escapeAttr(slug)}" data-languages="${escapeAttr(languages.join(','))}" data-fallback="${escapeAttr(fallbackLanguage)}" data-root-base="${escapeAttr(rootBase)}" defer></script>`;

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      injectI18nScript(fullPath, { rootBase, slug, languages, fallbackLanguage });
      continue;
    }
    if (!entry.isFile() || !entry.name.endsWith('.html')) {
      continue;
    }
    const html = readFileSync(fullPath, 'utf8');
    if (
      html.includes('data-slug=') &&
      html.includes('i18n.js')
    ) {
      continue;
    }
    if (/http-equiv\s*=\s*["']refresh["']/i.test(html)) {
      continue;
    }
    if (/<\/body>/i.test(html)) {
      const updated = html.replace(/<\/body>/i, `${scriptTag}\n</body>`);
      writeFileSync(fullPath, updated, 'utf8');
    }
  }
}

/**
 * Run a shell command in a sub-site directory with injected environment variables.
 * @param {string} command
 * @param {string} cwd
 * @param {NodeJS.ProcessEnv} env
 * @param {string} slug
 */
function runSubsiteCommand(command, cwd, env, slug) {
  console.log(`[build]   $ ${command}`);
  const result = spawnSync(command, {
    cwd,
    env,
    stdio: 'inherit',
    shell: true,
  });

  if (result.error) {
    throw new Error(
      `Failed to execute "${command}" for "${slug}": ${result.error.message}`,
    );
  }
  if (result.status !== 0) {
    throw new Error(
      `Command "${command}" for "${slug}" exited with code ${result.status}.`,
    );
  }
}

async function main() {
  const rootBase = normalizeRootBase(process.env.ROOT_BASE);
  console.log(`[build] Starting JoeDocs build (ROOT_BASE=${rootBase})`);

  // 1. Clean output directory
  rmSync(DIST_DIR, { recursive: true, force: true });
  mkdirSync(DIST_DIR, { recursive: true });

  // 2. Discover sub-sites recursively
  const siteDirs = discoverSites(SITES_DIR);
  console.log(`[build] Discovered ${siteDirs.length} sub-site(s) in sites/`);

  // 3. Parse and validate all manifests before running any builds (fail fast)
  const isWorkspaceSite = loadWorkspaceMatcher();
  const seenSlugs = new Map();
  const sites = siteDirs.map((dir) =>
    loadAndValidateManifest(dir, seenSlugs, isWorkspaceSite),
  );

  // 3.5 Ensure shared workspace dependencies are installed once if any are missing
  const needsWorkspaceInstall = sites.some(
    (site) =>
      site.workspaceManaged &&
      !site.hasExplicitInstall &&
      !areDependenciesInstalled(site.siteDir, ROOT_DIR),
  );
  if (needsWorkspaceInstall) {
    console.log('[build] Installing shared workspace dependencies at repository root...');
    runSubsiteCommand('npm install', ROOT_DIR, process.env, 'workspace-root');
  }

  // 4. Build and collect each sub-site
  const aggregatedManifest = [];

  for (const site of sites) {
    const siteBase = `${rootBase}${site.slug}/`;
    console.log(`[build] Building "${site.title}" -> ${siteBase}`);

    const subEnv = {
      ...process.env,
      ROOT_BASE: rootBase,
      SITE_BASE: siteBase,
      SITE_SLUG: site.slug,
      SITE_LANGUAGES: site.languages.join(','),
      SITE_FALLBACK_LANGUAGE: site.fallbackLanguage,
    };

    if (site.installCommand) {
      const shouldSkipAutoInstall =
        !site.hasExplicitInstall && areDependenciesInstalled(site.siteDir, site.siteDir);
      if (shouldSkipAutoInstall) {
        console.log('[build]   Skipping install (dependencies already installed)');
      } else {
        runSubsiteCommand(site.installCommand, site.siteDir, subEnv, site.slug);
      }
    }

    if (site.buildCommand) {
      runSubsiteCommand(site.buildCommand, site.siteDir, subEnv, site.slug);
    }

    if (!existsSync(site.resolvedOutDir) || !statSync(site.resolvedOutDir).isDirectory()) {
      throw new Error(
        `Output directory "${site.outDir}" (${site.resolvedOutDir}) does not exist after building "${site.slug}".`,
      );
    }

    const targetDir = path.join(DIST_DIR, site.slug);
    const isRootStaticSite = site.resolvedOutDir === site.siteDir;

    cpSync(site.resolvedOutDir, targetDir, {
      recursive: true,
      filter: (src) => {
        if (!isRootStaticSite) {
          return true;
        }
        const rel = path.relative(site.resolvedOutDir, src);
        if (!rel) {
          return true;
        }
        const topSegment = rel.split(path.sep)[0];
        return !STATIC_ROOT_EXCLUDES.has(topSegment);
      },
    });

    injectI18nScript(targetDir, {
      rootBase,
      slug: site.slug,
      languages: site.languages,
      fallbackLanguage: site.fallbackLanguage,
    });

    aggregatedManifest.push({
      title: site.title,
      slug: site.slug,
      description: site.description,
      tags: site.tags,
      framework: site.framework,
      icon: site.icon,
      links: site.links,
      languages: site.languages,
      fallbackLanguage: site.fallbackLanguage,
      url: siteBase,
      sourceDir: path.relative(ROOT_DIR, site.siteDir).replace(/\\/g, '/'),
    });
  }

  // 5. Write aggregated manifest sorted alphabetically by title
  aggregatedManifest.sort((a, b) =>
    a.title.localeCompare(b.title, undefined, { sensitivity: 'base' }),
  );
  mkdirSync(path.dirname(MANIFEST_OUT), { recursive: true });
  writeFileSync(
    MANIFEST_OUT,
    `${JSON.stringify(aggregatedManifest, null, 2)}\n`,
    'utf8',
  );
  console.log(
    `[build] Wrote aggregated manifest to ${path.relative(ROOT_DIR, MANIFEST_OUT)}`,
  );

  // 6. Generate central homepage & 404 page
  await buildHub({
    rootDir: ROOT_DIR,
    distDir: DIST_DIR,
    manifestPath: MANIFEST_OUT,
    rootBase,
  });

  const indexHtml = path.join(DIST_DIR, 'index.html');
  const notFoundHtml = path.join(DIST_DIR, '404.html');
  if (!existsSync(indexHtml) || !existsSync(notFoundHtml)) {
    throw new Error('Hub build failed to produce dist/index.html and dist/404.html.');
  }

  console.log(
    `[build] Complete! Built ${aggregatedManifest.length} sub-site(s) + hub into dist/.`,
  );
}

main().catch((err) => {
  console.error(`[build] ERROR: ${err.message}`);
  process.exit(1);
});
