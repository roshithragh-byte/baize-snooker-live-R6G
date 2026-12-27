import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { parseFrameScores } from '../server/frameParser.js'

describe('parseFrameScores — baseline valid inputs', () => {
  it('parses standard comma-separated frames with inline breaks', () => {
    // Verified fixture from server/frameParser.ts JSDoc & audit doc 07
    const frames = parseFrameScores('68-24, 14-89(72), 104(104)-0, 72-31')
    assert.equal(frames.length, 4)
    assert.deepEqual(frames[0], {
      frame: 1,
      score1: 68,
      score2: 24,
      break1: undefined,
      break2: undefined,
      winner: 1,
      isCentury1: false,
      isCentury2: false,
      raw: '68-24',
    })
    assert.deepEqual(frames[1], {
      frame: 2,
      score1: 14,
      score2: 89,
      break1: undefined,
      break2: 72,
      winner: 2,
      isCentury1: false,
      isCentury2: false,
      raw: '14-89(72)',
    })
    assert.deepEqual(frames[2], {
      frame: 3,
      score1: 104,
      score2: 0,
      break1: 104,
      break2: undefined,
      winner: 1,
      isCentury1: true,
      isCentury2: false,
      raw: '104(104)-0',
    })
    assert.equal(frames[3].winner, 1)
  })

  it('parses space-separated frames', () => {
    // Verified fixture from server/frameParser.ts JSDoc & audit doc 07
    const frames = parseFrameScores('65(50)-12 31-70(64)')
    assert.equal(frames.length, 2)
    assert.equal(frames[0].score1, 65)
    assert.equal(frames[0].break1, 50)
    assert.equal(frames[1].score2, 70)
    assert.equal(frames[1].break2, 64)
  })

  it('parses representative mockData fixture', () => {
    // Verified fixture from server/mockData.ts:435
    const frames = parseFrameScores(
      '77(61)-23, 21-69, 64-55, 0-116(116), 91(78)-4, 28-72(59), 66-31, 14-83(70)',
    )
    assert.equal(frames.length, 8)
    assert.equal(frames[3].isCentury2, true)
    assert.equal(frames[3].break2, 116)
  })

  it('strips HTML tags and ignores trailing incomplete text', () => {
    // Verified fixtures from audit doc 07
    const htmlFrames = parseFrameScores('<b>72(60)-14</b>, 84-0')
    assert.equal(htmlFrames.length, 2)
    assert.equal(htmlFrames[0].score1, 72)
    assert.equal(htmlFrames[0].break1, 60)

    const partialFrames = parseFrameScores('12-65(55), (incomplete)')
    assert.equal(partialFrames.length, 1)
    assert.equal(partialFrames[0].score2, 65)
    assert.equal(partialFrames[0].break2, 55)
  })

  it('returns empty array for empty or non-score inputs', () => {
    assert.deepEqual(parseFrameScores(undefined), [])
    assert.deepEqual(parseFrameScores(''), [])
    assert.deepEqual(parseFrameScores('   '), [])
    assert.deepEqual(parseFrameScores('garbage input'), [])
  })
})

describe('parseFrameScores — DATA-001 regressions', () => {
  it('does not split on commas inside parenthesised break data', () => {
    // Verified fixture from audit doc 07 (DATA-001)
    const frames = parseFrameScores('147(147)-0, 62(50,62)-12')
    assert.equal(frames.length, 2)
    assert.equal(frames[0].score1, 147)
    assert.equal(frames[0].break1, 147)
    assert.equal(frames[0].isCentury1, true)

    assert.equal(frames[1].frame, 2)
    assert.equal(frames[1].score1, 62)
    assert.equal(frames[1].score2, 12)
    assert.equal(frames[1].break1, 62)
    assert.equal(frames[1].winner, 1)
  })

  it('handles comma+space inside parenthesised breaks without dropping subsequent frames [synthetic]', () => {
    const frames = parseFrameScores('84(51)-12, 112(54, 58)-0, 70-15')
    assert.equal(frames.length, 3)
    assert.equal(frames[1].score1, 112)
    assert.equal(frames[1].break1, 58)
    assert.equal(frames[2].score1, 70)
    assert.equal(frames[2].score2, 15)
  })

  it('selects the highest break from multiple break lists in a frame [synthetic]', () => {
    const frames = parseFrameScores('120(20,100)-5, 115(52,63)-14, 130(55,75)-74(50,24)')
    assert.equal(frames.length, 3)

    assert.equal(frames[0].break1, 100)
    assert.equal(frames[0].isCentury1, true)

    assert.equal(frames[1].break1, 63)
    assert.equal(frames[1].isCentury1, false)

    assert.equal(frames[2].break1, 75)
    assert.equal(frames[2].break2, 50)
  })

  it('does not split on semicolons inside parenthesised break lists [synthetic]', () => {
    const frames = parseFrameScores('118(52;66)-0')
    assert.equal(frames.length, 1)
    assert.equal(frames[0].score1, 118)
    assert.equal(frames[0].score2, 0)
    assert.equal(frames[0].break1, 66)
  })

  it('attributes trailing break to the player who could actually score it', () => {
    // Verified fixture from audit doc 07 (DATA-001)
    const frames = parseFrameScores('68-24 (51); 0-112 (112); 71-5')
    assert.equal(frames.length, 3)

    assert.equal(frames[0].score1, 68)
    assert.equal(frames[0].score2, 24)
    assert.equal(frames[0].break1, 51)
    assert.equal(frames[0].break2, undefined)

    assert.equal(frames[1].score1, 0)
    assert.equal(frames[1].score2, 112)
    assert.equal(frames[1].break1, undefined)
    assert.equal(frames[1].break2, 112)
    assert.equal(frames[1].isCentury2, true)

    assert.equal(frames[2].score1, 71)
    assert.equal(frames[2].score2, 5)
    assert.equal(frames[2].break1, undefined)
    assert.equal(frames[2].break2, undefined)
  })

  it('attributes trailing break accurately with comma delimiters [synthetic]', () => {
    const frames = parseFrameScores('94-18 (72), 14-88 (64)')
    assert.equal(frames.length, 2)
    assert.equal(frames[0].break1, 72)
    assert.equal(frames[0].break2, undefined)
    assert.equal(frames[1].break1, undefined)
    assert.equal(frames[1].break2, 64)
  })
})
