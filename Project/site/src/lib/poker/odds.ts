import { Card } from './deck'

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { Hand } = require('pokersolver')

export function calcPotOdds(pot: number, toCall: number): number {
  if (toCall <= 0) return 0
  return (toCall / (pot + toCall)) * 100
}

// Monte Carlo equity: what % of the time does the player's hand win against a random opponent?
export function calculateEquity(
  playerHand: Card[],
  communityCards: Card[],
  deck: Card[]
): number {
  if (playerHand.length < 2 || deck.length < 2) return 50

  const SIMS = 300
  const needed = 5 - communityCards.length
  let wins = 0
  let total = 0

  for (let i = 0; i < SIMS; i++) {
    if (deck.length < needed + 2) break

    // Partial Fisher-Yates for the cards we need
    const d = [...deck]
    const take = needed + 2
    for (let j = 0; j < take; j++) {
      const k = j + Math.floor(Math.random() * (d.length - j))
      ;[d[j], d[k]] = [d[k], d[j]]
    }

    const board = [...communityCards, ...d.slice(0, needed)]
    const opponentHand = d.slice(needed, needed + 2)

    try {
      const ph = Hand.solve([...playerHand, ...board])
      const oh = Hand.solve([...opponentHand, ...board])
      const winners = Hand.winners([ph, oh])
      total++
      if (winners.length === 2) wins += 0.5
      else if (winners[0] === ph) wins += 1
    } catch {
      // skip bad simulation
    }
  }

  return total === 0 ? 50 : (wins / total) * 100
}
