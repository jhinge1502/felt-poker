// eslint-disable-next-line @typescript-eslint/no-require-imports
const { Hand } = require('pokersolver')

export interface DrawInfo {
  name: string        // poker term  e.g. "Flush Draw"
  plainName: string   // plain English e.g. "4 hearts — need one more"
  outs: number        // number of cards that complete the draw
  outCards: string    // exactly which cards help e.g. "any remaining heart (9 cards)"
  why: string         // one sentence on what happens when you hit
}

export interface OutsResult {
  draws: DrawInfo[]
  totalOuts: number
  estimate: number      // Rule of 2/4 result
  multiplier: 2 | 4    // which rule applies
  cardsLeft: number
  unseenCards: number   // denominator for the "real" calculation
  madeHand: string | null
}

const RANK_VALUE: Record<string, number> = {
  '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8,
  '9': 9, 'T': 10, 'J': 11, 'Q': 12, 'K': 13, 'A': 14,
}

const RANK_NAME: Record<number, string> = {
  1: 'Ace', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7',
  8: '8', 9: '9', 10: 'Ten', 11: 'Jack', 12: 'Queen', 13: 'King', 14: 'Ace',
}

const SUIT_FULL: Record<string, string> = {
  h: 'heart', d: 'diamond', c: 'club', s: 'spade',
}

function rv(card: string): number {
  return RANK_VALUE[card[0]] ?? 0
}

function rn(rank: number): string {
  return RANK_NAME[rank] ?? String(rank)
}

export function detectOuts(playerHand: string[], communityCards: string[]): OutsResult {
  const cardsLeft = 5 - communityCards.length
  // 52 total - 2 hole cards - community cards already revealed
  const unseenCards = 52 - 2 - communityCards.length

  if (communityCards.length === 0) {
    return { draws: [], totalOuts: 0, estimate: 0, multiplier: 4, cardsLeft: 5, unseenCards: 47, madeHand: null }
  }

  if (cardsLeft === 0) {
    try {
      const solved = Hand.solve([...playerHand, ...communityCards])
      return { draws: [], totalOuts: 0, estimate: 0, multiplier: 2, cardsLeft: 0, unseenCards: 0, madeHand: solved.name }
    } catch {
      return { draws: [], totalOuts: 0, estimate: 0, multiplier: 2, cardsLeft: 0, unseenCards: 0, madeHand: null }
    }
  }

  const multiplier: 2 | 4 = cardsLeft >= 2 ? 4 : 2
  const allCards = [...playerHand, ...communityCards]

  let currentRank = 0
  let currentHandName = ''
  try {
    const solved = Hand.solve(allCards)
    currentRank = solved.rank
    currentHandName = solved.name
  } catch {
    currentRank = 0
  }

  const draws: DrawInfo[] = []

  // ── Flush draw ────────────────────────────────────────────────────────────
  const suitCount: Record<string, number> = {}
  const holeSuitCount: Record<string, number> = {}
  for (const card of allCards) suitCount[card[1]] = (suitCount[card[1]] ?? 0) + 1
  for (const card of playerHand) holeSuitCount[card[1]] = (holeSuitCount[card[1]] ?? 0) + 1

  for (const [suit, count] of Object.entries(suitCount)) {
    if (count === 4 && (holeSuitCount[suit] ?? 0) >= 1) {
      const fullSuit = SUIT_FULL[suit] ?? suit
      draws.push({
        name: 'Flush Draw',
        plainName: `4 ${fullSuit}s — one more completes your flush`,
        outs: 9,
        outCards: `any ${fullSuit} (9 remaining in the deck)`,
        why: `A fifth ${fullSuit} gives you a flush — five cards of the same suit, which beats a pair, two pair, and straights.`,
      })
    }
  }

  // ── Straight draws ────────────────────────────────────────────────────────
  const allRankVals = [...new Set(allCards.map(c => rv(c)))]
  const holeRankVals = playerHand.map(c => rv(c))

  const ranksSet = new Set(allRankVals)
  if (ranksSet.has(14)) ranksSet.add(1) // Ace can play low
  const holeRanksSet = new Set(holeRankVals)
  if (holeRanksSet.has(14)) holeRanksSet.add(1)

  let foundOESD = false
  let foundGutshot = false

  // Look for 4 consecutive ranks → OESD
  for (let low = 1; low <= 11; low++) {
    const seq = [low, low + 1, low + 2, low + 3]
    if (seq.every(r => ranksSet.has(r)) && seq.some(r => holeRanksSet.has(r)) && !foundOESD) {
      foundOESD = true
      const completingRanks: number[] = []
      if (low > 1) completingRanks.push(low - 1)
      if (low + 3 < 14) completingRanks.push(low + 4)
      const outs = completingRanks.length * 4
      const rankWords = completingRanks.map(rn)
      draws.push({
        name: 'Open-Ended Straight Draw',
        plainName: `${rn(low)}-${rn(low+1)}-${rn(low+2)}-${rn(low+3)} — one card on either end finishes a straight`,
        outs,
        outCards: `any ${rankWords.join(' or ')} (4 of each = ${outs} cards)`,
        why: `A straight is five cards in a row. You have four — hitting a ${rankWords.join(' or ')} completes it and beats most hands.`,
      })
    }
  }

  // Look for gutshots (5-window with middle gap)
  if (!foundOESD) {
    for (let low = 1; low <= 10; low++) {
      const window = [low, low + 1, low + 2, low + 3, low + 4]
      const present = window.filter(r => ranksSet.has(r))
      const missing = window.find(r => !ranksSet.has(r))

      if (present.length === 4 && missing !== undefined) {
        const isGap = missing > low && missing < low + 4
        if (!isGap) continue
        if (!window.some(r => holeRanksSet.has(r))) continue
        if (!foundGutshot) {
          foundGutshot = true
          draws.push({
            name: 'Gutshot Straight Draw',
            plainName: `4 cards with a gap — only a ${rn(missing)} fills it`,
            outs: 4,
            outCards: `any ${rn(missing)} (4 remaining in the deck)`,
            why: `A straight needs five consecutive cards. You have four with a gap at ${rn(missing)} — only those 4 cards can complete it.`,
          })
        }
      }
    }
  }

  // ── Overcards (only when no pair or better) ────────────────────────────────
  if (currentRank <= 1) {
    const boardRankVals = communityCards.map(c => rv(c))
    const maxBoard = Math.max(...boardRankVals)
    const overcards = playerHand.filter(c => rv(c) > maxBoard)

    if (overcards.length === 2) {
      const r1 = rn(rv(overcards[0]))
      const r2 = rn(rv(overcards[1]))
      draws.push({
        name: 'Two Overcards',
        plainName: `Your ${r1} and ${r2} are both higher than every card on the board`,
        outs: 6,
        outCards: `any ${r1} or ${r2} (3 of each = 6 cards)`,
        why: `Pairing either card gives you the highest possible pair on this board — called "top pair," which usually wins.`,
      })
    } else if (overcards.length === 1) {
      const r = rn(rv(overcards[0]))
      draws.push({
        name: 'One Overcard',
        plainName: `Your ${r} is higher than every card on the board`,
        outs: 3,
        outCards: `any ${r} (3 remaining in the deck)`,
        why: `If a ${r} lands on the board, you pair your highest card — giving you "top pair," which usually leads.`,
      })
    }
  }

  const totalOuts = Math.min(draws.reduce((s, d) => s + d.outs, 0), 20)
  const estimate = Math.min(Math.round(totalOuts * multiplier), 99)
  const madeHand = currentRank >= 3 ? currentHandName : null

  return { draws, totalOuts, estimate, multiplier, cardsLeft, unseenCards, madeHand }
}
