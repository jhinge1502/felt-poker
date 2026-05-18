import { Card, createDeck, shuffle } from './deck'

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { Hand } = require('pokersolver')

export type Phase = 'idle' | 'preflop' | 'flop' | 'turn' | 'river' | 'showdown'
export type ActionType = 'fold' | 'check' | 'call' | 'raise'

export interface ActionRecord {
  player: 'player' | 'ai'
  action: ActionType
  amount: number
}

export interface GameState {
  phase: Phase
  deck: Card[]
  playerHand: Card[]
  aiHand: Card[]
  communityCards: Card[]
  pot: number
  playerStreetBet: number
  aiStreetBet: number
  playerStack: number
  aiStack: number
  activePlayer: 'player' | 'ai' | null
  streetHistory: ActionRecord[]
  hasRaisedPreflop: boolean
  lastAction: ActionRecord | null
  winner: 'player' | 'ai' | 'tie' | null
  winnerHandName: string | null
  handNumber: number
  playerWins: number
  aiWins: number
  showAICards: boolean
}

export const SMALL_BLIND = 10
export const BIG_BLIND = 20
const STARTING_STACK = 1000

export function initGame(): GameState {
  return {
    phase: 'idle',
    deck: [],
    playerHand: [],
    aiHand: [],
    communityCards: [],
    pot: 0,
    playerStreetBet: 0,
    aiStreetBet: 0,
    playerStack: STARTING_STACK,
    aiStack: STARTING_STACK,
    activePlayer: null,
    streetHistory: [],
    hasRaisedPreflop: false,
    lastAction: null,
    winner: null,
    winnerHandName: null,
    handNumber: 0,
    playerWins: 0,
    aiWins: 0,
    showAICards: false,
  }
}

export function dealNewHand(state: GameState): GameState {
  let playerStack = state.playerStack < BIG_BLIND ? STARTING_STACK : state.playerStack
  let aiStack = state.aiStack < BIG_BLIND ? STARTING_STACK : state.aiStack

  const deck = shuffle(createDeck())
  const playerHand: Card[] = [deck[0], deck[2]]
  const aiHand: Card[] = [deck[1], deck[3]]

  return {
    ...state,
    phase: 'preflop',
    deck: deck.slice(4),
    playerHand,
    aiHand,
    communityCards: [],
    pot: SMALL_BLIND + BIG_BLIND,
    playerStreetBet: SMALL_BLIND,
    aiStreetBet: BIG_BLIND,
    playerStack: playerStack - SMALL_BLIND,
    aiStack: aiStack - BIG_BLIND,
    activePlayer: 'player',
    streetHistory: [],
    hasRaisedPreflop: false,
    lastAction: null,
    winner: null,
    winnerHandName: null,
    handNumber: state.handNumber + 1,
    showAICards: false,
  }
}

export function applyAction(
  state: GameState,
  player: 'player' | 'ai',
  action: ActionType,
  raiseTo?: number
): GameState {
  const other: 'player' | 'ai' = player === 'player' ? 'ai' : 'player'
  const myBet = player === 'player' ? state.playerStreetBet : state.aiStreetBet
  const theirBet = player === 'player' ? state.aiStreetBet : state.playerStreetBet
  const toCall = Math.max(0, theirBet - myBet)
  const myStack = player === 'player' ? state.playerStack : state.aiStack

  const record: ActionRecord = { player, action, amount: 0 }

  if (action === 'fold') {
    const aiWins = other === 'ai' ? state.aiWins + 1 : state.aiWins
    const playerWins = other === 'player' ? state.playerWins + 1 : state.playerWins
    const playerStack = other === 'player' ? state.playerStack + state.pot : state.playerStack
    const aiStack = other === 'ai' ? state.aiStack + state.pot : state.aiStack
    return {
      ...state,
      winner: other,
      winnerHandName: 'Fold',
      phase: 'showdown',
      activePlayer: null,
      showAICards: true,
      lastAction: record,
      streetHistory: [...state.streetHistory, record],
      playerStack,
      aiStack,
      playerWins,
      aiWins,
    }
  }

  if (action === 'check') {
    const prevAction = state.streetHistory[state.streetHistory.length - 1]
    const betsEqual = state.playerStreetBet === state.aiStreetBet
    const streetDone =
      prevAction?.action === 'check' ||
      (betsEqual && prevAction?.action === 'call')

    const newHistory = [...state.streetHistory, { ...record }]
    const newState: GameState = { ...state, lastAction: { ...record }, streetHistory: newHistory }
    if (streetDone) return advanceStreet(newState)
    return { ...newState, activePlayer: other }
  }

  if (action === 'call') {
    const chips = Math.min(toCall, myStack)
    record.amount = chips
    const newPlayerStreet = player === 'player' ? state.playerStreetBet + chips : state.playerStreetBet
    const newAIStreet = player === 'ai' ? state.aiStreetBet + chips : state.aiStreetBet
    const newPlayerStack = player === 'player' ? state.playerStack - chips : state.playerStack
    const newAIStack = player === 'ai' ? state.aiStack - chips : state.aiStack

    const newHistory = [...state.streetHistory, record]
    const newState: GameState = {
      ...state,
      pot: state.pot + chips,
      playerStreetBet: newPlayerStreet,
      aiStreetBet: newAIStreet,
      playerStack: newPlayerStack,
      aiStack: newAIStack,
      lastAction: record,
      streetHistory: newHistory,
    }

    // Preflop: SB calling the initial BB gives BB the option to raise
    const isSBCallingInitialBB =
      state.phase === 'preflop' &&
      !state.hasRaisedPreflop &&
      player === 'player' &&
      state.streetHistory.length === 0

    if (isSBCallingInitialBB) return { ...newState, activePlayer: 'ai' }
    return advanceStreet(newState)
  }

  if (action === 'raise') {
    const raiseToTotal = raiseTo ?? theirBet + BIG_BLIND * 2
    const chips = Math.min(raiseToTotal - myBet, myStack)
    record.amount = chips
    const newPlayerStreet = player === 'player' ? state.playerStreetBet + chips : state.playerStreetBet
    const newAIStreet = player === 'ai' ? state.aiStreetBet + chips : state.aiStreetBet
    const newPlayerStack = player === 'player' ? state.playerStack - chips : state.playerStack
    const newAIStack = player === 'ai' ? state.aiStack - chips : state.aiStack

    return {
      ...state,
      pot: state.pot + chips,
      playerStreetBet: newPlayerStreet,
      aiStreetBet: newAIStreet,
      playerStack: newPlayerStack,
      aiStack: newAIStack,
      activePlayer: other,
      streetHistory: [...state.streetHistory, record],
      hasRaisedPreflop: state.phase === 'preflop' ? true : state.hasRaisedPreflop,
      lastAction: record,
    }
  }

  return state
}

function advanceStreet(state: GameState): GameState {
  const base = { playerStreetBet: 0, aiStreetBet: 0, streetHistory: [], hasRaisedPreflop: false }

  switch (state.phase) {
    case 'preflop':
      return { ...state, ...base, phase: 'flop', communityCards: state.deck.slice(0, 3), deck: state.deck.slice(3), activePlayer: 'ai' }
    case 'flop':
      return { ...state, ...base, phase: 'turn', communityCards: [...state.communityCards, state.deck[0]], deck: state.deck.slice(1), activePlayer: 'ai' }
    case 'turn':
      return { ...state, ...base, phase: 'river', communityCards: [...state.communityCards, state.deck[0]], deck: state.deck.slice(1), activePlayer: 'ai' }
    case 'river':
      return evaluateShowdown(state)
    default:
      return state
  }
}

function evaluateShowdown(state: GameState): GameState {
  try {
    const ph = Hand.solve([...state.playerHand, ...state.communityCards])
    const ah = Hand.solve([...state.aiHand, ...state.communityCards])
    const winners = Hand.winners([ph, ah])

    let winner: 'player' | 'ai' | 'tie'
    let winnerHandName: string

    if (winners.length === 2) {
      winner = 'tie'
      winnerHandName = `Tie — ${ph.name}`
    } else if (winners[0] === ph) {
      winner = 'player'
      winnerHandName = ph.name
    } else {
      winner = 'ai'
      winnerHandName = ah.name
    }

    const playerStack =
      winner === 'player' ? state.playerStack + state.pot
      : winner === 'tie' ? state.playerStack + Math.floor(state.pot / 2)
      : state.playerStack
    const aiStack =
      winner === 'ai' ? state.aiStack + state.pot
      : winner === 'tie' ? state.aiStack + Math.ceil(state.pot / 2)
      : state.aiStack

    return {
      ...state,
      phase: 'showdown',
      winner,
      winnerHandName,
      playerStack,
      aiStack,
      playerWins: winner === 'player' ? state.playerWins + 1 : state.playerWins,
      aiWins: winner === 'ai' ? state.aiWins + 1 : state.aiWins,
      activePlayer: null,
      showAICards: true,
    }
  } catch {
    return { ...state, phase: 'showdown', winner: 'tie', winnerHandName: 'Tie', showAICards: true }
  }
}

// Rule-based AI decision using actual hand strength
export function makeAIDecision(state: GameState): { action: ActionType; raiseTo?: number } {
  const strength = getAIHandStrength(state.aiHand, state.communityCards)
  const myBet = state.aiStreetBet
  const theirBet = state.playerStreetBet
  const toCall = Math.max(0, theirBet - myBet)
  const breakEven = toCall > 0 ? (toCall / (state.pot + toCall)) * 100 : 0
  const adj = Math.max(0, Math.min(99, strength + (Math.random() - 0.5) * 8))

  // Value raise / 3-bet with strong hands
  if (adj > 65) {
    return { action: 'raise', raiseTo: valueRaise(state, myBet, theirBet, toCall) }
  }

  // Bluff / bluff-raise with weak hands at phase-appropriate frequency
  const bluffFreq: Record<string, number> = { preflop: 0.05, flop: 0.12, turn: 0.14, river: 0.09 }
  const isBluff = adj < 38 && Math.random() < (bluffFreq[state.phase] ?? 0)
  if (isBluff) {
    if (toCall === 0) return { action: 'raise', raiseTo: bluffBet(state, myBet) }
    if (Math.random() < 0.35) return { action: 'raise', raiseTo: bluffBet(state, myBet, theirBet) }
  }

  // Medium hand: call/check
  if (adj > breakEven + 5) {
    return toCall === 0 ? { action: 'check' } : { action: 'call' }
  }

  if (toCall === 0) return { action: 'check' }
  if (Math.random() < 0.12) return { action: 'call' } // bluff-catch
  return { action: 'fold' }
}

function valueRaise(state: GameState, myBet: number, theirBet: number, toCall: number): number {
  if (toCall > 0) {
    // 3-bet: 2.5x their raise or 85% of the pot after calling — whichever is larger
    const potAfterCall = state.pot + toCall
    const target = Math.max(Math.floor(theirBet * 2.5), Math.floor(potAfterCall * 0.85))
    return Math.min(target, state.aiStack + myBet)
  }
  // First to act: 70% pot bet
  const bet = Math.max(BIG_BLIND * 2, Math.floor(state.pot * 0.7))
  return Math.min(myBet + bet, state.aiStack + myBet)
}

function bluffBet(state: GameState, myBet: number, theirBet?: number): number {
  if (theirBet !== undefined) {
    // Bluff-raise: 2.2x their bet
    return Math.min(Math.floor(theirBet * 2.2), state.aiStack + myBet)
  }
  // Bluff first bet: 55% pot
  const bet = Math.max(BIG_BLIND * 2, Math.floor(state.pot * 0.55))
  return Math.min(myBet + bet, state.aiStack + myBet)
}

function getAIHandStrength(aiHand: Card[], communityCards: Card[]): number {
  if (communityCards.length === 0) return preflopStrength(aiHand)
  try {
    const solved = Hand.solve([...aiHand, ...communityCards])
    // Approximate win-rate by hand rank vs a random opponent hand
    const BASE: Record<number, number> = {
      1: 28,  // high card
      2: 55,  // pair
      3: 68,  // two pair
      4: 72,  // three of a kind
      5: 79,  // straight
      6: 83,  // flush
      7: 91,  // full house
      8: 95,  // four of a kind
      9: 99,  // straight flush
    }
    const base = BASE[solved.rank] ?? 50
    return Math.max(0, Math.min(99, base + (Math.random() - 0.5) * 16))
  } catch {
    return 50
  }
}

function preflopStrength(hand: Card[]): number {
  if (hand.length < 2) return 50
  const rv = (r: string) =>
    ({ '2':2,'3':3,'4':4,'5':5,'6':6,'7':7,'8':8,'9':9,'T':10,'J':11,'Q':12,'K':13,'A':14 } as Record<string,number>)[r] ?? 2

  const r1 = rv(hand[0][0])
  const r2 = rv(hand[1][0])
  const suited = hand[0][1] === hand[1][1]
  const gap = Math.abs(r1 - r2)
  const high = Math.max(r1, r2)
  const low = Math.min(r1, r2)

  if (r1 === r2) return 45 + (r1 / 14) * 50  // pocket pairs
  let s = (high / 14) * 40 + (low / 14) * 20
  if (suited) s += 5
  if (gap === 1) s += 5
  if (gap === 2) s += 2
  if (high === 14) s += 10
  return Math.min(84, s)
}
