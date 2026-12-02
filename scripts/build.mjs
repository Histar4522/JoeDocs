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
 */
function loadAndValidateManifest(siteDir, seenSlugs) {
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
  const defaultInstall = hasPackageLock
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

  return {
    title,
    slug,
    description,
    outDir,
    resolvedOutDir,
    installCommand,
    buildCommand,
    tags,
    framework,
    icon,
    links,
    siteDir,
  };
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
  const seenSlugs = new Map();
  const sites = siteDirs.map((dir) => loadAndValidateManifest(dir, seenSlugs));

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
    };

    if (site.installCommand) {
      runSubsiteCommand(site.installCommand, site.siteDir, subEnv, site.slug);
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

    aggregatedManifest.push({
      title: site.title,
      slug: site.slug,
      description: site.description,
      tags: site.tags,
      framework: site.framework,
      icon: site.icon,
      links: site.links,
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
