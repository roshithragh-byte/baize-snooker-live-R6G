import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

const cssPath = path.resolve('src/index.css')
const css = fs.readFileSync(cssPath, 'utf8')

describe('T05 MatchCard mobile layout CSS regressions', () => {
  it('uses minmax(0, 1fr) in mobile grid breakpoint so cards cannot expand track width', () => {
    const mobileBlock = css.slice(css.indexOf('@media (max-width: 820px)'))
    assert.match(mobileBlock, /\.match-grid[\s\S]*?grid-template-columns:\s*minmax\(0,\s*1fr\)/)
  })

  it('constrains .match-card and .match-round-name with min-width: 0 and ellipsis', () => {
    assert.match(css, /\.match-card\s*\{[^}]*min-width:\s*0;/)
    assert.match(css, /\.match-round-meta\s*\{[^}]*flex-wrap:\s*wrap;[^}]*min-width:\s*0;/)
    assert.match(css, /\.match-round-name\s*\{[^}]*min-width:\s*0;[^}]*overflow:\s*hidden;[^}]*text-overflow:\s*ellipsis;/)
  })

  it('constrains .foot-highlights > span so long notes cannot push the favorite button off-card', () => {
    assert.match(css, /\.foot-highlights\s*>\s*span\s*\{[^}]*min-width:\s*0;[^}]*overflow:\s*hidden;[^}]*text-overflow:\s*ellipsis;/)
  })
})
