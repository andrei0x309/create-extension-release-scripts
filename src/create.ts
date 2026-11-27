#!/usr/bin/env node
/**
 * create-extension-release-scripts
 *
 * Scaffolds release-scripts/, external.release.scripts.config.ts, package.json
 * scripts, .gitignore entry, and installs `archiver` into an extension repo.
 */

import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
// Works from both src/create.ts and dist/create.js
const TEMPLATES_DIR = path.resolve(__dirname, '..', 'templates')

const DEFAULT_SCRIPTS: Record<string, string> = {
  'ext:post-build': 'bun run ./release-scripts/post-build.ts',
  'ext:build:firefox': 'bun run build && bun run ./release-scripts/post-build.ts firefox',
  'ext:source': 'bun run ./release-scripts/create-source-archive.ts',
  'ext:zip': 'bun run build && bun run ./release-scripts/create-release.ts --no-github',
  'ext:release': 'bun run ./release-scripts/version-release.ts',
  'ext:publish':
    'bun run build && bun run ext:release && bun run ./release-scripts/create-release.ts',
  'ext:publish:only': 'bun run build && bun run ./release-scripts/create-release.ts',
}

function copyDirRecursive(src: string, dest: string): void {
  if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true })
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name)
    const destPath = path.join(dest, entry.name)
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath)
    } else {
      fs.copyFileSync(srcPath, destPath)
      console.log(`  ✔ ${path.relative(process.cwd(), destPath)}`)
    }
  }
}

function detectPackageManager(cwd: string, override?: string): 'bun' | 'pnpm' | 'npm' {
  if (override === 'bun' || override === 'pnpm' || override === 'npm') return override
  if (fs.existsSync(path.join(cwd, 'bun.lock')) || fs.existsSync(path.join(cwd, 'bun.lockb'))) {
    return 'bun'
  }
  if (fs.existsSync(path.join(cwd, 'pnpm-lock.yaml'))) return 'pnpm'
  if (fs.existsSync(path.join(cwd, 'package-lock.json'))) return 'npm'
  return 'bun'
}

function getFlagValue(args: string[], flag: string): string | undefined {
  const idx = args.indexOf(flag)
  if (idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith('-')) {
    return args[idx + 1]
  }
  return undefined
}

function printHelp(): void {
  console.log(`
create-extension-release-scripts

Usage:
  bunx create-extension-release-scripts [options]
  npx create-extension-release-scripts [options]

Options:
  --no-gitignore     Do not create/update .gitignore to ignore release-scripts/
  --no-scripts       Do not add ext:* scripts to package.json
  --force-scripts    Overwrite existing ext:* scripts in package.json
  --no-install       Do not automatically install 'archiver' as a devDependency
  --pm <bun|npm|pnpm> Package manager to use for installing 'archiver'
  --help, -h         Show this help message

What it does:
  1. Copies release-scripts/ into your project root.
  2. Creates external.release.scripts.config.ts (skipped if it already exists).
  3. Appends release-scripts/ to .gitignore (unless --no-gitignore).
  4. Adds ext:* release scripts to package.json (unless --no-scripts).
  5. Installs 'archiver' as a devDependency if missing (unless --no-install).
`)
}

const args = process.argv.slice(2)

if (args.includes('--help') || args.includes('-h')) {
  printHelp()
  process.exit(0)
}

const skipGitignore = args.includes('--no-gitignore')
const skipScripts = args.includes('--no-scripts')
const forceScripts = args.includes('--force-scripts')
const skipInstall = args.includes('--no-install')
const pmOverride = getFlagValue(args, '--pm')

const cwd = process.cwd()
console.log('\n🚀 create-extension-release-scripts\n')

// 1. Copy release-scripts/
const srcScripts = path.join(TEMPLATES_DIR, 'release-scripts')
const destScripts = path.join(cwd, 'release-scripts')

if (!fs.existsSync(srcScripts)) {
  console.error(`❌ Templates not found at: ${srcScripts}`)
  console.error('   Please reinstall the package.')
  process.exit(1)
}

console.log('📁 Copying release-scripts/ ...')
copyDirRecursive(srcScripts, destScripts)

// 2. Copy config file (never overwrite)
const configSrc = path.join(TEMPLATES_DIR, 'external.release.scripts.config.ts')
const configDest = path.join(cwd, 'external.release.scripts.config.ts')

if (fs.existsSync(configDest)) {
  console.log(
    '\n⚠️  external.release.scripts.config.ts already exists — skipping (your config is preserved).',
  )
} else {
  fs.copyFileSync(configSrc, configDest)
  console.log('\n✔ external.release.scripts.config.ts created.')
  console.log('  👉 Edit it to match your extension ID, paths, and release preferences.')
}

// 3. Update .gitignore
if (skipGitignore) {
  console.log('\n⏭️  Skipping .gitignore update (--no-gitignore).')
} else {
  const gitignorePath = path.join(cwd, '.gitignore')
  const marker = '# extension-release-scripts'
  const entry = `\n${marker}\nrelease-scripts/\n`
  const existing = fs.existsSync(gitignorePath) ? fs.readFileSync(gitignorePath, 'utf8') : ''

  if (existing.includes(marker) || existing.includes('release-scripts/')) {
    console.log('\n⏭️  .gitignore already ignores release-scripts/ — skipping.')
  } else {
    fs.appendFileSync(gitignorePath, entry, 'utf8')
    console.log('\n✔ .gitignore updated — release-scripts/ will be ignored by Git.')
  }
}

// 4. Add ext:* scripts and install archiver in package.json
const pkgPath = path.join(cwd, 'package.json')
if (!fs.existsSync(pkgPath)) {
  console.log(
    '\n⚠️  No package.json found in current directory — skipping scripts & archiver install.',
  )
} else {
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'))

  if (skipScripts) {
    console.log('\n⏭️  Skipping package.json scripts (--no-scripts).')
  } else {
    pkg.scripts = pkg.scripts ?? {}
    let added = 0
    for (const [name, cmd] of Object.entries(DEFAULT_SCRIPTS)) {
      if (!(name in pkg.scripts) || forceScripts) {
        pkg.scripts[name] = cmd
        added++
      }
    }
    fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8')
    console.log(`\n✔ package.json updated (${added} script(s) added).`)
  }

  const hasArchiver = Boolean(pkg.dependencies?.archiver || pkg.devDependencies?.archiver)
  if (hasArchiver) {
    console.log('\n✔ archiver is already in package.json.')
  } else if (skipInstall) {
    console.log('\n⏭️  Skipping archiver install (--no-install). Run: bun add -d archiver')
  } else {
    const pm = detectPackageManager(cwd, pmOverride)
    const installCmd = pm === 'npm' ? 'npm install -D archiver' : `${pm} add -D archiver`
    console.log(`\n📦 Installing archiver via "${installCmd}" ...`)
    try {
      execSync(installCmd, { cwd, stdio: 'inherit' })
      console.log('✔ archiver installed.')
    } catch {
      console.warn(`\n⚠️  Could not auto-install archiver. Please run manually: ${installCmd}`)
    }
  }
}

console.log(
  '\n✅ Done! Run `bun run ext:publish -- --help` or check external.release.scripts.config.ts.\n',
)
