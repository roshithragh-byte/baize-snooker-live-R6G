import type { ParsedFrame } from './types.js'

/**
 * Parses snooker.org FrameScores strings into structured frame-by-frame data.
 * Common formats seen in api.snooker.org:
 *   "68-24, 14-89(72), 104(104)-0, 72-31"
 *   "68-24 (51); 0-112 (112); 71-5"
 *   "65(50)-12 31-70(64)"
 */
export function parseFrameScores(raw?: string): ParsedFrame[] {
  if (!raw || typeof raw !== 'string') return []

  const trimmed = raw.trim()
  if (!trimmed) return []

  // Split by comma or semicolon (most common). If neither present, split on whitespace before digit-digit patterns.
  const segments = trimmed.includes(',') || trimmed.includes(';')
    ? trimmed.split(/[,;]+/)
    : trimmed.split(/\s+(?=\d+(?:\([^)]*\))?\s*-\s*\d+)/)

  const frames: ParsedFrame[] = []
  let idx = 1

  for (const rawSeg of segments) {
    const seg = rawSeg.replace(/<[^>]*>/g, '').trim()
    if (!seg) continue

    // Match score1 (optional break) - score2 (optional break)
    const match = seg.match(/^(\d+)\s*(?:\((\d+)[^)]*\))?\s*[-:]\s*(\d+)\s*(?:\((\d+)[^)]*\))?/)
    if (!match) continue

    const score1 = Number.parseInt(match[1], 10)
    const break1 = match[2] ? Number.parseInt(match[2], 10) : undefined
    const score2 = Number.parseInt(match[3], 10)
    const break2 = match[4] ? Number.parseInt(match[4], 10) : undefined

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
