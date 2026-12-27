import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')

describe('T09 Stitch UI modernization invariants', () => {
  it('bundles the optimized arena hero backdrop asset in public/assets/', () => {
    const heroPath = path.join(repoRoot, 'public/assets/hero-arena.jpg')
    assert.ok(fs.existsSync(heroPath), 'public/assets/hero-arena.jpg must exist')
    const stats = fs.statSync(heroPath)
    assert.ok(stats.size > 10_000 && stats.size < 300_000, `Unexpected hero asset size: ${stats.size}`)
  })

  it('loads the Stitch design-system display, sans, and mono fonts with dark theme-color', () => {
    const html = fs.readFileSync(path.join(repoRoot, 'index.html'), 'utf8')
    assert.match(html, /class="dark"/)
    assert.match(html, /name="theme-color"\s+content="#0B0F0C"/i)
    assert.match(html, /Wix\+Madefor\+Display/)
    assert.match(html, /Instrument\+Sans/)
    assert.match(html, /Spline\+Sans\+Mono/)
  })

  it('preserves BottomNav mobile navigation IDs and aria-current state', () => {
    const navSrc = fs.readFileSync(path.join(repoRoot, 'src/components/BottomNav.tsx'), 'utf8')
    for (const id of ['mobile-nav-live', 'mobile-nav-tournaments', 'mobile-nav-rankings', 'mobile-nav-favorites']) {
      assert.ok(navSrc.includes(id), `BottomNav must preserve id ${id}`)
    }
    assert.match(navSrc, /aria-current=/)
  })

  it('uses monogram initials instead of fictional Stitch portrait images', () => {
    const liveSrc = fs.readFileSync(path.join(repoRoot, 'src/components/LiveView.tsx'), 'utf8')
    assert.doesNotMatch(liveSrc, /image_2\.png|image_3\.png/)
    assert.ok(!fs.existsSync(path.join(repoRoot, 'public/assets/image_2.png')))
    assert.ok(!fs.existsSync(path.join(repoRoot, 'public/assets/image_3.png')))
  })
})
