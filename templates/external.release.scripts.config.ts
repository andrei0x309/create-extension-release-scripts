/**
 * external.release.scripts.config.ts
 *
 * Configuration file for release-scripts/ at the root of your extension project.
 * Edit this file to match your extension's paths, store IDs, and release behavior.
 *
 * Re-running `create-extension-release-scripts` will update the scripts without
 * overwriting this file.
 */

// ─── Directories ──────────────────────────────────────────────────────────────
/** Chromium/Chrome build output directory (kept untouched for unpacked loading). */
export const DIST_DIR = 'dist'

/** Separate Firefox build output directory (generated from DIST_DIR). */
export const FIREFOX_DIST_DIR = 'dist-firefox'

/** Output directory for release ZIPs, changelogs, and source archives. */
export const RELEASE_DIR = 'releases'

// ─── Release ZIP Archives ─────────────────────────────────────────────────────
/** Extra directories (beyond DIST_DIR / FIREFOX_DIST_DIR) to include in release ZIPs. */
export const RELEASE_EXTRA_DIRS: string[] = []

/** Extra root files to include in release ZIPs (missing files are skipped). */
export const RELEASE_FILE_PIPES: string[] = ['LICENSE', 'README.md', 'PRIVACY_POLICY.md']

// ─── Source Archive (for Firefox AMO / store review) ──────────────────────────
/** Directories included in the source archive (missing directories are skipped). */
export const SOURCE_DIR_PIPES: string[] = [
  '.github',
  'public',
  'release-scripts',
  'repo_res',
  'src',
  'tests',
]

/** Root files included in the source archive (missing files are skipped). */
export const SOURCE_FILE_PIPES: string[] = [
  '.browserslistrc',
  '.prettierrc',
  'biome.json',
  'bun.lock',
  'bunfig.toml',
  'external.release.scripts.config.ts',
  'index.html',
  'LICENSE',
  'package.json',
  'README.md',
  'tsconfig.json',
  'tsconfig.node.json',
  'vite.config.ts',
]

// ─── Post-build ───────────────────────────────────────────────────────────────
/** Remove `content*` files from `${DIST_DIR}/assets/` during post-build (e.g. CRXJS cleanup). */
export const CLEAN_CONTENT_ASSETS = true

// ─── Firefox Manifest Tweaks ──────────────────────────────────────────────────
/**
 * Override `background.scripts` in the Firefox manifest.
 * Leave `undefined` to automatically use `[manifest.background.service_worker]`
 * from your Chromium manifest (e.g. `service-worker-loader.js` for CRXJS).
 */
export const FIREFOX_BACKGROUND_SCRIPTS: string[] | undefined = undefined

/** Firefox manifest `author` field. */
export const FF_AUTHOR = 'andrei0x309'

/** Firefox manifest `developer` block. */
export const FF_DEVELOPER = {
  name: 'andrei0x309',
  url: 'https://github.com/andrei0x309',
}

/** Firefox `browser_specific_settings.gecko` block. */
export const FF_GECKO = {
  id: 'your-extension@example.com',
  strict_min_version: '140.0',
  data_collection_permissions: {
    required: ['none'],
  },
}

/** Firefox `browser_specific_settings.gecko_android` block (set `undefined` to omit). */
export const FF_GECKO_ANDROID: { strict_min_version: string } | undefined = {
  strict_min_version: '142.0',
}

// ─── GitHub Release & Versioning ──────────────────────────────────────────────
/** Whether `create-release.ts` should create a GitHub release via `gh` CLI. */
export const CREATE_GITHUB_RELEASE = true

/** Git branch required when creating a version tag or GitHub release. */
export const RELEASE_BRANCH = 'main'

/** Path to CHANGELOG.md (relative to project root) for GitHub release notes. */
export const CHANGELOG_PATH = 'CHANGELOG.md'
