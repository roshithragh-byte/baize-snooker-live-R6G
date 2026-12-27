import type { ParsedFrame } from './types.js'

/**
 * Parses snooker.org FrameScores strings into structured frame-by-frame data.
 * Common formats seen in api.snooker.org:
 *   "68-24, 14-89(72), 104(104)-0, 72-31"
 *   "68-24 (51); 0-112 (112); 71-5"
 *   "65(50)-12 31-70(64)"
 */
function splitFrameSegments(trimmed: string): string[] {
  const segments: string[] = []
  let depth = 0
  let start = 0
  let hasTopLevelDelimiter = false

  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i]
    if (ch === '(') {
      depth++
    } else if (ch === ')' && depth > 0) {
      depth--
    } else if (depth === 0 && (ch === ',' || ch === ';')) {
      hasTopLevelDelimiter = true
      segments.push(trimmed.slice(start, i))
      start = i + 1
    }
  }

  if (hasTopLevelDelimiter) {
    segments.push(trimmed.slice(start))
    return segments
  }

  return trimmed.split(/\s+(?=\d+(?:\([^)]*\))?\s*[-:]\s*\d+)/)
}

function parseMaxBreak(rawList?: string): number | undefined {
  if (!rawList) return undefined
  const matches = rawList.match(/\d+/g)
  if (!matches) return undefined
  let max = 0
  for (const token of matches) {
    const n = Number.parseInt(token, 10)
    if (n > max) max = n
  }
  return max > 0 ? max : undefined
}

export function parseFrameScores(raw?: string): ParsedFrame[] {
  if (!raw || typeof raw !== 'string') return []

  const trimmed = raw.trim()
  if (!trimmed) return []

  const segments = splitFrameSegments(trimmed)
  const frames: ParsedFrame[] = []
  let idx = 1

  for (const rawSeg of segments) {
    const seg = rawSeg.replace(/<[^>]*>/g, '').trim()
    if (!seg) continue

    // Match score1 (optional break list) - score2 (optional whitespace + break list)
    const match = seg.match(/^(\d+)\s*(?:\(([^)]*)\))?\s*[-:]\s*(\d+)(\s*)(?:\(([^)]*)\))?/)
    if (!match) continue

    const score1 = Number.parseInt(match[1], 10)
    let break1 = parseMaxBreak(match[2])
    const score2 = Number.parseInt(match[3], 10)
    const hasSpaceBeforeSecondBreak = match[4].length > 0
    let break2 = parseMaxBreak(match[5])

    // If only a trailing break is present (no break1), attribute it using score bounds
    if (break1 === undefined && break2 !== undefined) {
      const fits1 = break2 <= score1
      const fits2 = break2 <= score2
      if (fits1 && !fits2) {
        break1 = break2
        break2 = undefined
      } else if (!fits1 && !fits2) {
        break2 = undefined
      } else if (fits1 && fits2 && hasSpaceBeforeSecondBreak) {
        // Ambiguous trailing break (e.g. "68-64 (51)"): avoid guessing attribution
        break2 = undefined
      }
    }

    const winner: 1 | 2 | 0 = score1 > score2 ? 1 : score2 > score1 ? 2 : 0

    frames.push({
      frame: idx++,
      score1,
      score2,
      break1,
      break2,
      winner,
      isCentury1: typeof break1 === 'number' && break1 >= 100,
      isCentury2: typeof break2 === 'number' && break2 >= 100,
      raw: seg,
    })
  }

  return frames
}

export function getDefaultRoundName(round: number): string {
  switch (round) {
    case 1: return 'Qualifying Round 1'
    case 2: return 'Qualifying Round 2'
    case 3: return 'Qualifying Round 3'
    case 4: return 'Qualifying Round 4'
    case 5: return 'Qualifying Round 5'
    case 6: return 'Qualifying Round 6'
    case 20: return 'Qualifying Round 7'
    case 21: return 'Qualifying Round 8'
    case 19: return 'Round Robin'
    case 16: return 'Wildcard Match'
    case 7: return 'Round 1'
    case 8: return 'Round 2'
    case 9: return 'Round 3'
    case 10: return 'Round 4'
    case 11: return 'Round 5'
    case 12: return 'Round 6'
    case 13: return 'Quarterfinals'
    case 14: return 'Semifinals'
    case 15: return 'Final'
    case 18: return 'Third-Place Playoff'
    case 17: return 'Champion'
    default: return `Round ${round}`
  }
}
