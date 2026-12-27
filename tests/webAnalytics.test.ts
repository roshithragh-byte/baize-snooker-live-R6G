import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')

function listSourceFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  const files: string[] = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...listSourceFiles(full))
    } else if (/\.(ts|tsx|js|jsx)$/.test(entry.name)) {
      files.push(full)
    }
  }
  return files
}

describe('T08 Vercel Web Analytics integration', () => {
  it('declares @vercel/analytics without third-party tracking dependencies', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8')) as {
      dependencies?: Record<string, string>
    }
    const deps = pkg.dependencies ?? {}
    assert.ok(deps['@vercel/analytics'], '@vercel/analytics must be in dependencies')

    const forbidden = ['posthog-js', 'mixpanel-browser', '@amplitude/analytics-browser', 'react-ga4', 'plausible-tracker', '@sentry/react']
    for (const name of forbidden) {
      assert.equal(deps[name], undefined, `Unexpected third-party tracker dependency: ${name}`)
    }
  })

  it('imports and mounts <Analytics /> from @vercel/analytics/react exactly once in src/main.tsx', () => {
    const mainSrc = fs.readFileSync(path.join(repoRoot, 'src/main.tsx'), 'utf8')
    assert.match(mainSrc, /import\s+\{\s*Analytics\s*\}\s+from\s+['"]@vercel\/analytics\/react['"]/)
    const mounts = mainSrc.match(/<Analytics\b[^>]*\/>/g) ?? []
    assert.equal(mounts.length, 1, `Expected exactly 1 <Analytics /> mount in src/main.tsx, found ${mounts.length}`)
  })

  it('does not duplicate analytics imports or add custom event tracking in src/', () => {
    const srcFiles = listSourceFiles(path.join(repoRoot, 'src'))
    const importingFiles: string[] = []
    for (const file of srcFiles) {
      const content = fs.readFileSync(file, 'utf8')
      if (content.includes('@vercel/analytics')) {
        importingFiles.push(path.relative(repoRoot, file))
        assert.doesNotMatch(content, /\btrack\s*\(/, `Custom track() events must not be added in ${file}`)
      }
    }
    assert.deepEqual(importingFiles, ['src/main.tsx'])
  })
})
