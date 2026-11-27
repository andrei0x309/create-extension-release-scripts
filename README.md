# create-extension-release-scripts

> Scaffold browser-extension release scripts into any project — one source of truth across all your extensions, configured by a single root file.

## Features

- **Single source of truth**: Re-run the CLI anytime to update `release-scripts/` across your repos without touching your config.
- **Separate Firefox build directory**: Builds Firefox into `dist-firefox/` (configurable) so your unpacked Chrome build in `dist/` is never overwritten.
- **Configurable everything**: Release directory, GitHub release toggle, background script fallback, Gecko IDs, source archive pipes, and more in `external.release.scripts.config.ts`.
- **Ready out of the box**: Automatically adds `ext:*` scripts to `package.json`, installs `archiver`, and ignores `release-scripts/` in `.gitignore` (all optional via flags).

## Usage

Run in the root of your browser-extension project:

```bash
bunx create-extension-release-scripts
# or with npm:
npx create-extension-release-scripts
```

### CLI Options

| Flag                    | Description                                          |
| ----------------------- | ---------------------------------------------------- |
| `--no-gitignore`        | Do **not** add `release-scripts/` to `.gitignore`    |
| `--no-scripts`          | Do **not** add `ext:*` scripts to `package.json`     |
| `--force-scripts`       | Overwrite existing `ext:*` scripts in `package.json` |
| `--no-install`          | Do **not** automatically install `archiver`          |
| `--pm <bun\|npm\|pnpm>` | Force package manager for installing `archiver`      |
| `--help`, `-h`          | Show help message                                    |

## What gets created

```
your-extension-repo/
├── external.release.scripts.config.ts   ← project config (never overwritten)
├── .gitignore                           ← ignores release-scripts/ (unless --no-gitignore)
├── package.json                         ← adds ext:* scripts & archiver devDependency
└── release-scripts/
    ├── create-release.ts
    ├── create-source-archive.ts
    ├── post-build.ts
    ├── version-release.ts
    ├── utils/
    │   └── firefoxify.ts
    └── tests/
        └── release-scripts.ts
```

## Scripts added to `package.json`

| Script              | What it does                                                                      |
| ------------------- | --------------------------------------------------------------------------------- |
| `ext:post-build`    | Cleans CRXJS `content*` assets in `dist/assets/` and formats `dist/manifest.json` |
| `ext:build:firefox` | Runs `build` then generates a separate Firefox build in `dist-firefox/`           |
| `ext:source`        | Zips source files into `releases/source/<version>.zip` (for Firefox AMO review)   |
| `ext:zip`           | Runs `build` and creates Chrome & Firefox release ZIPs without a GitHub release   |
| `ext:release`       | Bumps version in `package.json`, commits, tags `v<version>`, and pushes           |
| `ext:publish`       | Full release: `build` → `ext:release` → zips → GitHub release                     |
| `ext:publish:only`  | Runs `build` → zips → GitHub release (without bumping version)                    |

### Typical Workflows

- **Chrome Web Store**: `bun run ext:publish` (builds `dist/`, bumps version & tags, zips `releases/<version>.zip`, creates GitHub release).
- **Firefox AMO**: `bun run ext:build:firefox` (keeps `dist/` intact for Chrome and writes Firefox build to `dist-firefox/`) and `bun run ext:source` (zips source code for Mozilla review).
- **Local ZIPs only**: `bun run ext:zip` (builds both Chrome and Firefox ZIPs without touching GitHub).

## Script CLI Flags

Each script also supports `--help` (`-h`) and extra flags:

- `create-release.ts`: `--chrome`, `--firefox`, `--no-github` / `rebuild`, `--github`
- `post-build.ts`: `firefox` / `--firefox`
- `version-release.ts`: `--patch` (default), `--minor`, `--major`

## Configuration (`external.release.scripts.config.ts`)

| Export                       | Default                                         | Purpose                                                                            |
| ---------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------- |
| `DIST_DIR`                   | `'dist'`                                        | Chromium build output directory                                                    |
| `FIREFOX_DIST_DIR`           | `'dist-firefox'`                                | Separate Firefox build output directory                                            |
| `RELEASE_DIR`                | `'releases'`                                    | Output directory for ZIPs & changelogs                                             |
| `RELEASE_EXTRA_DIRS`         | `[]`                                            | Extra directories to include in release ZIPs                                       |
| `RELEASE_FILE_PIPES`         | `['LICENSE', 'README.md', 'PRIVACY_POLICY.md']` | Extra files in release ZIPs                                                        |
| `SOURCE_DIR_PIPES`           | `['.github', 'public', ...]`                    | Directories in source archive                                                      |
| `SOURCE_FILE_PIPES`          | `['package.json', ...]`                         | Files in source archive                                                            |
| `CLEAN_CONTENT_ASSETS`       | `true`                                          | Remove `dist/assets/content*` on post-build                                        |
| `FIREFOX_BACKGROUND_SCRIPTS` | `undefined`                                     | Override `background.scripts` (defaults to `[manifest.background.service_worker]`) |
| `FF_AUTHOR`                  | `'andrei0x309'`                                 | Firefox manifest `author`                                                          |
| `FF_DEVELOPER`               | `{ name, url }`                                 | Firefox manifest `developer`                                                       |
| `FF_GECKO`                   | `{ id, strict_min_version, ... }`               | `browser_specific_settings.gecko`                                                  |
| `FF_GECKO_ANDROID`           | `{ strict_min_version }`                        | `browser_specific_settings.gecko_android` (or `undefined` to omit)                 |
| `CREATE_GITHUB_RELEASE`      | `true`                                          | Toggle `gh release create` in `create-release.ts`                                  |
| `RELEASE_BRANCH`             | `'main'`                                        | Required git branch for releases                                                   |
| `CHANGELOG_PATH`             | `'CHANGELOG.md'`                                | Changelog file for GitHub release notes                                            |

## Requirements

- **Bun** (`>= 1.0.0`) to execute the TypeScript release scripts
- **GitHub CLI** (`gh`) if `CREATE_GITHUB_RELEASE` is `true`

## Development (this repo)

```bash
bun install
bun run lint        # Biome check
bun run typecheck   # TypeScript check
bun run build       # Bundle CLI to dist/create.js
```

## License

MIT
