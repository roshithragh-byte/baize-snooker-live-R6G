import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

const rankingsTsx = fs.readFileSync(path.resolve('src/components/RankingsView.tsx'), 'utf8')
const css = fs.readFileSync(path.resolve('src/index.css'), 'utf8')

describe('T06 Rankings mobile layout regressions', () => {
  it('renders inline movement indicator and column classes in RankingsView', () => {
    assert.match(rankingsTsx, /className="rank-delta-inline"/)
    assert.match(rankingsTsx, /className="right rank-col-earnings"/)
    assert.match(rankingsTsx, /className="right rank-col-follow"/)
    assert.match(rankingsTsx, /className="rank-player-name"/)
  })

  it('uses fixed table layout, inline movement, and compact columns on mobile', () => {
    const mobileBlock = css.slice(css.indexOf('@media (max-width: 820px)'))
    assert.match(mobileBlock, /\.rankings-table\s*\{[^}]*table-layout:\s*fixed;/)
    assert.match(mobileBlock, /\.rankings-table\s+\.rank-delta-inline\s*\{[^}]*display:\s*block;/)
    assert.match(mobileBlock, /\.rankings-table\s+\.rank-col-earnings\s*\{[^}]*width:\s*84px;/)
    assert.match(mobileBlock, /\.rankings-table\s+\.rank-col-follow\s*\{[^}]*width:\s*50px;/)
  })

  it('allows long player names to wrap cleanly without overflowing table columns', () => {
    assert.match(css, /\.rank-player-name\s*\{[^}]*overflow-wrap:\s*anywhere;/)
    assert.match(css, /\.rank-money\s*\{[^}]*white-space:\s*nowrap;/)
  })
})
