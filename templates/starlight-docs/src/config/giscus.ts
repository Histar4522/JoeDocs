/**
 * Giscus configuration for GitHub Discussions comments.
 *
 * Generate your own values at https://giscus.app/ and either:
 * 1. Set GISCUS_REPO, GISCUS_REPO_ID, GISCUS_CATEGORY, and GISCUS_CATEGORY_ID
 *    as environment variables (e.g., in GitHub Actions or .env), OR
 * 2. Replace the placeholder values below directly.
 */
export const giscusConfig = {
  repo: process.env.GISCUS_REPO || 'OWNER/REPO',
  repoId: process.env.GISCUS_REPO_ID || 'REPLACE_WITH_REPO_ID',
  category: process.env.GISCUS_CATEGORY || 'Announcements',
  categoryId: process.env.GISCUS_CATEGORY_ID || 'REPLACE_WITH_CATEGORY_ID',
  mapping: 'pathname',
  strict: '0',
  reactionsEnabled: '1',
  emitMetadata: '0',
  inputPosition: 'bottom',
  lang: 'en',
};

export const isGiscusConfigured =
  Boolean(giscusConfig.repo) &&
  giscusConfig.repo !== 'OWNER/REPO' &&
  Boolean(giscusConfig.repoId) &&
  !giscusConfig.repoId.startsWith('REPLACE_WITH_') &&
  Boolean(giscusConfig.category) &&
  Boolean(giscusConfig.categoryId) &&
  !giscusConfig.categoryId.startsWith('REPLACE_WITH_');
