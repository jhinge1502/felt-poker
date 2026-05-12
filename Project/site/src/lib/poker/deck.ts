export type Card = string // e.g. 'Ah', 'Kd', 'Ts', '2c'

const RANKS = ['2','3','4','5','6','7','8','9','T','J','Q','K','A']
const SUITS = ['h','d','c','s']

export function createDeck(): Card[] {
  const deck: Card[] = []
  for (const rank of RANKS) {
    for (const suit of SUITS) {
      deck.push(`${rank}${suit}`)
    }
  }
  return deck
}

export function shuffle(deck: Card[]): Card[] {
  const d = [...deck]
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[d[i], d[j]] = [d[j], d[i]]
  }
  return d
}

export function rankDisplay(card: Card): string {
  return card[0] === 'T' ? '10' : card[0]
}

export function suitSymbol(card: Card): string {
  return ({ h: '♥', d: '♦', c: '♣', s: '♠' } as Record<string, string>)[card[1]] ?? card[1]
}

export function isRedCard(card: Card): boolean {
  return card[1] === 'h' || card[1] === 'd'
}
