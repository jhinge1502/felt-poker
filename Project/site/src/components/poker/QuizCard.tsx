'use client'

import { useState, useMemo } from 'react'
import { ActionType } from '@/lib/poker/engine'
import { detectOuts } from '@/lib/poker/outs'

interface Props {
  canCheck: boolean
  toCall: number
  playerStack: number
  pot: number
  currentMaxBet: number
  equity: number
  potOdds: number
  numCommunityCards: number
  phase: string
  streetRaiseCount: number
  playerHand: string[]
  communityCards: string[]
  onAction: (action: ActionType, raiseTo?: number) => void
}

type Stage = 'asking' | 'revealed'

interface Feedback {
  quality: 'correct' | 'close' | 'wrong'
  headline: string
  explanation: string
}

interface Concept {
  term: string
  definition: string
}

function buildFeedback(
  chosen: ActionType,
  equity: number,
  potOdds: number,
  toCall: number,
): Feedback {
  const edge = equity - potOdds

  if (chosen === 'fold') {
    if (toCall === 0) return {
      quality: 'wrong',
      headline: 'Folding for free is almost always a mistake.',
      explanation: `You gave up your hand without spending any chips. Even a weak hand should check here and see the next card for free. Pot odds are 0% when there's no bet to call, so any positive equity is pure gain.`,
    }
    if (equity > potOdds + 10) return {
      quality: 'wrong',
      headline: `You folded ${equity.toFixed(0)}% equity — well above the ${potOdds.toFixed(0)}% you needed.`,
      explanation: `You had a ${edge.toFixed(0)}-point edge. Folding when you're a mathematical favourite costs you money over time.`,
    }
    if (equity > potOdds) return {
      quality: 'close',
      headline: `Close fold — equity (${equity.toFixed(0)}%) was just above pot odds (${potOdds.toFixed(0)}%).`,
      explanation: `Calling would have been a small +${edge.toFixed(0)}-point edge. Playing tight is defensible, but in the long run you want to call when the math is in your favour.`,
    }
    return {
      quality: 'correct',
      headline: `Correct fold — equity (${equity.toFixed(0)}%) was below pot odds (${potOdds.toFixed(0)}%).`,
      explanation: `Calling would have lost you money on average. You needed ${potOdds.toFixed(0)}% equity to break even, and you only had ${equity.toFixed(0)}%.`,
    }
  }

  if (chosen === 'check') {
    if (equity > 65) return {
      quality: 'close',
      headline: `You checked with ${equity.toFixed(0)}% equity — consider betting here.`,
      explanation: `With this much equity you're a clear favourite. Betting builds the pot in your favour and denies your opponent a free card to catch up.`,
    }
    if (equity > 45) return {
      quality: 'correct',
      headline: `Reasonable check with ${equity.toFixed(0)}% equity.`,
      explanation: `Around even odds, keeping the pot small is fine. If you bet and get raised, you'd face a harder decision from a weaker position.`,
    }
    return {
      quality: 'correct',
      headline: `Good check with ${equity.toFixed(0)}% equity.`,
      explanation: `You're behind on average. Taking a free card makes sense — there's no reason to invest chips when the odds aren't in your favour.`,
    }
  }

  if (chosen === 'call') {
    if (edge > 15) return {
      quality: 'correct',
      headline: `Great call — ${edge.toFixed(0)}-point edge over pot odds.`,
      explanation: `Your equity (${equity.toFixed(0)}%) was well above the ${potOdds.toFixed(0)}% needed to break even. This spot was even raise-worthy.`,
    }
    if (edge > 0) return {
      quality: 'correct',
      headline: `Good call — equity beats pot odds by ${edge.toFixed(0)} points.`,
      explanation: `Any time your equity exceeds pot odds, calling is mathematically profitable over a large sample of hands.`,
    }
    if (edge > -8) return {
      quality: 'close',
      headline: `Borderline call — equity (${equity.toFixed(0)}%) just below pot odds (${potOdds.toFixed(0)}%).`,
      explanation: `You're paying slightly more for this call than your hand is worth. A fold would have been marginally more profitable over time.`,
    }
    return {
      quality: 'wrong',
      headline: `Too loose — equity (${equity.toFixed(0)}%) well below pot odds (${potOdds.toFixed(0)}%).`,
      explanation: `You paid significantly more for this call than your hand is worth. Folding saves chips here.`,
    }
  }

  // raise
  if (equity > 60) return {
    quality: 'correct',
    headline: `Great raise — ${equity.toFixed(0)}% equity supports aggression.`,
    explanation: `With a strong hand, raising builds the pot in your favour. You want more chips in the middle when you're ahead.`,
  }
  if (equity > 45) return {
    quality: 'close',
    headline: `Semi-bluff raise with ${equity.toFixed(0)}% equity.`,
    explanation: `You're not a big favourite, but raising puts pressure on your opponent. If called, you still have equity to fall back on.`,
  }
  return {
    quality: 'close',
    headline: `Bluff raise with only ${equity.toFixed(0)}% equity.`,
    explanation: `This works if your opponent folds, but if called you're behind. Bluffs are part of poker — make sure your story is believable.`,
  }
}

function getPokerConcept(
  chosen: ActionType,
  equity: number,
  toCall: number,
  phase: string,
  streetRaiseCount: number,
): Concept | null {
  if (chosen === 'fold' || chosen === 'check') return null

  if (chosen === 'call') {
    if (phase === 'preflop') {
      const betCount = streetRaiseCount + 2 // blinds = 1-bet, first raise = 2-bet
      return {
        term: `Calling a ${betCount}-Bet`,
        definition: `The blinds count as the opening bet (1-bet). Each raise adds one: first raise = 2-bet, re-raise = 3-bet. Calling — also called "flatting" — keeps the pot smaller instead of re-raising.`,
      }
    }
    return null
  }

  // raise cases
  const isPreflop = phase === 'preflop'
  const facingBet = toCall > 0
  const betNumber = streetRaiseCount + (isPreflop ? 2 : 1) // preflop: blinds are 1-bet

  if (equity > 60) {
    // Value raise
    if (isPreflop && !facingBet) return {
      term: `${betNumber}-Bet (Value)`,
      definition: `The ${ordinal(betNumber)} raise preflop. Raising for value means you have a strong hand and want more chips in before the flop. You're hoping to get called by a worse hand.`,
    }
    if (isPreflop && facingBet) return {
      term: `${betNumber}-Bet (Value)`,
      definition: `A ${betNumber}-bet is re-raising the previous raise. Preflop value ${betNumber}-bets signal a premium hand — typically AA, KK, QQ, or AK. You're trying to build a big pot while ahead.`,
    }
    if (!facingBet) return {
      term: 'Value Bet',
      definition: `Betting with a strong hand hoping your opponent calls with a worse one. The goal is to extract chips — you're ahead and want to build the pot. Value bets are typically 50–80% of the pot.`,
    }
    return {
      term: 'Value Raise',
      definition: `Raising a bet with a strong hand. You're representing even more strength and trying to get more chips in while you have the best of it. Ideally your opponent calls with a worse hand.`,
    }
  }

  if (equity < 40) {
    // Bluff
    if (isPreflop && !facingBet) return {
      term: `${betNumber}-Bet Bluff`,
      definition: `Raising preflop without a strong hand. If everyone folds, you win the blinds. The risk: getting called or re-raised by a better hand. Bluffs work best with hands that are unlikely to be dominated.`,
    }
    if (isPreflop && facingBet) return {
      term: `${betNumber}-Bet Bluff`,
      definition: `Re-raising preflop as a bluff — one of the boldest moves in poker. You're representing an extremely strong hand. If called, you have little equity to fall back on.`,
    }
    if (!facingBet) return {
      term: 'Bluff',
      definition: `Betting with a weak hand to make your opponent fold a better one. A pure bluff has almost no chance of winning at showdown — it works entirely by making your opponent give up. Size matters: too small and they call; too big and you risk too many chips.`,
    }
    return {
      term: 'Bluff-Raise',
      definition: `Raising a bet with a weak hand as a bluff. You're representing extreme strength with little equity behind you. High risk — if called or re-raised, you're in bad shape.`,
    }
  }

  // Semi-bluff (equity 40–60)
  if (!facingBet) return {
    term: 'Semi-Bluff',
    definition: `Betting with a drawing hand that isn't strong yet but has equity to improve. You can win two ways: your opponent folds now, or you complete your draw and win at showdown. Semi-bluffs are more powerful than pure bluffs because you have a backup plan.`,
  }
  return {
    term: 'Semi-Bluff Raise',
    definition: `Raising with a hand that has equity but isn't strong yet. Like a semi-bluff bet, you can win by making your opponent fold or by improving to the best hand. Adds pressure while keeping a fallback.`,
  }
}

function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return n + (s[(v - 20) % 10] || s[v] || s[0])
}

const qualityConfig = {
  correct: {
    badge: 'bg-green-900/70 text-green-300 border border-green-700/50',
    cardBorder: 'border-green-700/40',
    icon: '✓',
    label: 'Correct',
  },
  close: {
    badge: 'bg-yellow-900/70 text-yellow-300 border border-yellow-700/50',
    cardBorder: 'border-yellow-700/40',
    icon: '~',
    label: 'Close',
  },
  wrong: {
    badge: 'bg-red-900/70 text-red-300 border border-red-700/50',
    cardBorder: 'border-red-700/40',
    icon: '✗',
    label: 'Mistake',
  },
}

const POKER_TERMS = [
  { term: 'Value Bet', def: 'Betting with a strong hand hoping your opponent calls. You want more chips in when you\'re ahead.' },
  { term: 'Bluff', def: 'Betting with a weak hand to make your opponent fold. Works by representing strength you don\'t have.' },
  { term: 'Semi-Bluff', def: 'Betting with a drawing hand. You can win if they fold now, or if you hit your draw.' },
  { term: '2-Bet', def: 'Preflop: the first raise. Blinds are the 1-bet; raising them is a 2-bet.' },
  { term: '3-Bet', def: 'Re-raising the 2-bet. Strong signal preflop — typically a premium hand or a well-timed bluff.' },
  { term: '4-Bet', def: 'Re-raising the 3-bet. Usually signals AA or KK, or a rare bluff. Very few chips escape a 4-bet war.' },
  { term: 'Flat / Call', def: 'Calling a raise without re-raising. Keeps the pot smaller; often done with hands that play better postflop.' },
]

export function QuizCard({
  canCheck,
  toCall,
  playerStack,
  pot,
  currentMaxBet,
  equity,
  potOdds,
  numCommunityCards,
  phase,
  streetRaiseCount,
  playerHand,
  communityCards,
  onAction,
}: Props) {
  const [stage, setStage] = useState<Stage>('asking')
  const [chosen, setChosen] = useState<ActionType | null>(null)
  const [showMath, setShowMath] = useState(false)
  const [showTerms, setShowTerms] = useState(false)

  const outsResult = useMemo(
    () => detectOuts(playerHand, communityCards),
    [playerHand, communityCards]
  )

  const canRaise = playerStack > toCall
  const potSizedRaise = Math.min(
    currentMaxBet + Math.max(20, Math.floor(pot * 0.75)),
    currentMaxBet + playerStack
  )
  const cardsLeft = 5 - numCommunityCards

  const handlePick = (action: ActionType) => {
    setChosen(action)
    setStage('revealed')
  }

  const handleContinue = () => {
    if (!chosen) return
    onAction(chosen, chosen === 'raise' ? potSizedRaise : undefined)
  }

  const feedback = chosen ? buildFeedback(chosen, equity, potOdds, toCall) : null
  const concept = chosen ? getPokerConcept(chosen, equity, toCall, phase, streetRaiseCount) : null
  const qc = feedback ? qualityConfig[feedback.quality] : null

  const actionLabel = (a: ActionType) => {
    if (a === 'call') return `Call ${toCall} 🪙`
    if (a === 'raise') return `Raise to ${potSizedRaise} 🪙`
    if (a === 'check') return 'Check'
    return 'Fold'
  }

  if (stage === 'asking') {
    return (
      <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-4">
        {/* Header row */}
        <div className="flex items-center justify-between">
          <span className="text-white/70 text-sm font-bold uppercase tracking-wider">What's your move?</span>
          <div className="flex gap-3">
            <button
              onClick={() => { setShowTerms(!showTerms); setShowMath(false) }}
              className="text-xs text-white/30 hover:text-white/60 transition-colors underline underline-offset-2"
            >
              {showTerms ? 'hide terms' : 'poker terms'}
            </button>
            <button
              onClick={() => { setShowMath(!showMath); setShowTerms(false) }}
              className="text-xs text-white/30 hover:text-white/60 transition-colors underline underline-offset-2"
            >
              {showMath ? 'hide math' : 'how is this calculated?'}
            </button>
          </div>
        </div>

        {/* Equity / pot odds display */}
        <div className="flex gap-3">
          <div className="flex-1 bg-black/30 rounded-xl p-3 text-center">
            <div className="text-white/40 text-xs uppercase tracking-wider mb-1">Your Equity</div>
            <div className="text-2xl font-black text-green-400">{equity.toFixed(0)}%</div>
          </div>
          {toCall > 0 && (
            <>
              <div className="flex-1 bg-black/30 rounded-xl p-3 text-center">
                <div className="text-white/40 text-xs uppercase tracking-wider mb-1">Pot Odds</div>
                <div className={`text-2xl font-black ${equity >= potOdds ? 'text-green-400' : 'text-red-400'}`}>
                  {potOdds.toFixed(0)}%
                </div>
              </div>
              <div className="flex-1 bg-black/30 rounded-xl p-3 text-center">
                <div className="text-white/40 text-xs uppercase tracking-wider mb-1">Edge</div>
                <div className={`text-2xl font-black ${equity >= potOdds ? 'text-green-400' : 'text-red-400'}`}>
                  {equity >= potOdds ? '+' : ''}{(equity - potOdds).toFixed(0)}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Outs analysis — flop and turn only */}
        {outsResult.cardsLeft > 0 && outsResult.cardsLeft < 5 && (
          <div className="bg-black/20 rounded-xl p-3 border border-white/5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-white/50 text-xs font-semibold uppercase tracking-wider">
                {outsResult.draws.length > 0 ? 'Your Draws & Outs' : outsResult.madeHand ? 'Made Hand' : 'Hand Strength'}
              </span>
              {outsResult.draws.length > 0 && (
                <span className="text-white/25 text-xs">Rule of {outsResult.multiplier} shortcut</span>
              )}
            </div>

            {outsResult.draws.length > 0 && (
              <>
                {outsResult.draws.map(draw => (
                  <div key={draw.name} className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-amber-300 font-bold text-xs">{draw.name}</span>
                      <span className="text-white/20 text-xs">—</span>
                      <span className="text-white/60 text-xs">{draw.plainName}</span>
                    </div>
                    <div className="text-white/40 text-xs pl-0.5">
                      <span className="text-white/60">Cards that help you: </span>{draw.outCards}
                    </div>
                    <div className="text-white/35 text-xs pl-0.5 italic">{draw.why}</div>
                  </div>
                ))}

                {/* Rule of 2/4 math explained */}
                <div className="border-t border-white/5 pt-2 flex flex-col gap-1.5 text-xs">
                  <div className="text-white/50 font-semibold">
                    How to estimate at the table (Rule of {outsResult.multiplier}):
                  </div>
                  <div className="text-white/40 leading-relaxed">
                    There are <span className="text-white/60">{outsResult.unseenCards} unseen cards</span> left in the deck.
                    You have <span className="text-white/60">{outsResult.totalOuts} outs</span> — cards that improve your hand.
                    {outsResult.cardsLeft >= 2
                      ? <> With <span className="text-white/60">2 cards still to come</span> (turn + river), the true odds are roughly {outsResult.totalOuts}/{outsResult.unseenCards} + {outsResult.totalOuts}/{outsResult.unseenCards - 1} ≈ <span className="text-white/60">{Math.round((outsResult.totalOuts / outsResult.unseenCards + outsResult.totalOuts / (outsResult.unseenCards - 1)) * 100)}%</span>.</>
                      : <> With <span className="text-white/60">1 card still to come</span> (river), the true odds are {outsResult.totalOuts}/{outsResult.unseenCards} ≈ <span className="text-white/60">{Math.round(outsResult.totalOuts / outsResult.unseenCards * 100)}%</span>.</>
                    }
                  </div>
                  <div className="text-white/40 leading-relaxed">
                    <span className="text-white/60">Shortcut: </span>
                    {outsResult.totalOuts} outs × {outsResult.multiplier} = <span className="text-amber-300 font-bold">~{outsResult.estimate}%</span>
                    <span className="text-white/30"> (close enough for a quick table decision)</span>
                  </div>
                  <div className="flex items-center gap-2 pt-0.5">
                    <span className="text-white/30">Simulation result:</span>
                    <span className="text-white/60 font-semibold">{equity.toFixed(0)}%</span>
                    {Math.abs(outsResult.estimate - equity) <= 6
                      ? <span className="text-green-500">✓ rule was accurate</span>
                      : <span className="text-white/25">{outsResult.estimate > equity ? 'rule slightly high' : 'rule slightly low'} — draws can overlap</span>}
                  </div>
                </div>
              </>
            )}

            {outsResult.madeHand && outsResult.draws.length === 0 && (
              <p className="text-xs text-white/50">
                You already have a <span className="text-white/70 font-semibold">{outsResult.madeHand}</span> — your equity comes from the strength of your current hand, not from drawing to a better one.
              </p>
            )}

            {!outsResult.madeHand && outsResult.draws.length === 0 && (
              <p className="text-xs text-white/40">
                No flush or straight draws found. Your equity is based on your pair or high-card strength — the simulation accounts for all the ways you can still win or lose.
              </p>
            )}
          </div>
        )}

        {/* Poker terms glossary */}
        {showTerms && (
          <div className="bg-black/20 rounded-xl p-3 flex flex-col gap-2 text-xs border border-white/5">
            {POKER_TERMS.map(({ term, def }) => (
              <div key={term}>
                <span className="text-white/70 font-semibold">{term}</span>
                <span className="text-white/30"> — </span>
                <span className="text-white/50">{def}</span>
              </div>
            ))}
          </div>
        )}

        {/* Math explanation */}
        {showMath && (
          <div className="bg-black/20 rounded-xl p-3 flex flex-col gap-3 text-xs text-white/50 leading-relaxed border border-white/5">
            <div>
              <span className="text-white/70 font-semibold">Equity ({equity.toFixed(0)}%)</span>
              {' — '}
              We ran 300 Monte Carlo simulations: dealt out the remaining {cardsLeft} community card{cardsLeft !== 1 ? 's' : ''} randomly 300 times and counted how often your hand beats the AI. Your equity is your estimated win rate across those 300 runouts.
            </div>
            {toCall > 0 ? (
              <div>
                <span className="text-white/70 font-semibold">Pot Odds ({potOdds.toFixed(1)}%)</span>
                {' — '}
                call ÷ (pot + call) = {toCall} ÷ ({pot} + {toCall}) = {toCall} ÷ {pot + toCall} = <span className="text-white/70">{potOdds.toFixed(1)}%</span>. This is the minimum win rate you need to break even on a call. If your equity exceeds this, calling is +EV long-term.
              </div>
            ) : (
              <div>
                <span className="text-white/70 font-semibold">Pot Odds (0%)</span>
                {' — '}
                No bet to call, so pot odds are 0%. Any hand with positive equity has pure upside from checking — there's no cost to staying in.
              </div>
            )}
          </div>
        )}

        {/* Action choices */}
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => handlePick('fold')}
            className="flex-1 min-w-[80px] py-3 rounded-xl bg-red-900/60 border border-red-700/50 text-red-300 font-bold text-sm hover:bg-red-800/60 transition-colors"
          >
            Fold
          </button>
          {canCheck ? (
            <button
              onClick={() => handlePick('check')}
              className="flex-1 min-w-[80px] py-3 rounded-xl bg-blue-900/60 border border-blue-700/50 text-blue-300 font-bold text-sm hover:bg-blue-800/60 transition-colors"
            >
              Check
            </button>
          ) : (
            <button
              onClick={() => handlePick('call')}
              className="flex-1 min-w-[80px] py-3 rounded-xl bg-blue-900/60 border border-blue-700/50 text-blue-300 font-bold text-sm hover:bg-blue-800/60 transition-colors"
            >
              Call {toCall} 🪙
            </button>
          )}
          {canRaise && (
            <button
              onClick={() => handlePick('raise')}
              className="flex-1 min-w-[80px] py-3 rounded-xl bg-amber-700/60 border border-amber-600/50 text-amber-200 font-bold text-sm hover:bg-amber-600/60 transition-colors"
            >
              Raise to {potSizedRaise} 🪙
            </button>
          )}
        </div>
      </div>
    )
  }

  // Revealed stage
  return (
    <div className={`bg-white/5 border ${qc?.cardBorder ?? 'border-white/10'} rounded-2xl p-4 flex flex-col gap-4`}>
      {/* Result header */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className={`text-xs font-bold uppercase px-2.5 py-1 rounded-full ${qc?.badge}`}>
          {qc?.icon} {qc?.label}
        </span>
        <span className="text-white/40 text-sm">
          You chose: <strong className="text-white/70">{chosen ? actionLabel(chosen) : ''}</strong>
        </span>
      </div>

      {/* Headline + explanation */}
      <p className="text-white/90 text-sm font-semibold leading-relaxed">{feedback?.headline}</p>
      <p className="text-white/60 text-sm leading-relaxed">{feedback?.explanation}</p>

      {/* Outs analysis in revealed stage */}
      {outsResult.cardsLeft > 0 && outsResult.cardsLeft < 5 && outsResult.draws.length > 0 && (
        <div className="bg-black/20 rounded-xl p-3 border border-white/5 flex flex-col gap-3">
          <span className="text-white/50 text-xs font-semibold uppercase tracking-wider">Rule of {outsResult.multiplier} — How to Estimate at the Table</span>
          {outsResult.draws.map(draw => (
            <div key={draw.name} className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="text-amber-300 font-bold text-xs">{draw.name}</span>
                <span className="text-white/20 text-xs">—</span>
                <span className="text-white/60 text-xs">{draw.plainName}</span>
              </div>
              <div className="text-white/40 text-xs pl-0.5">
                <span className="text-white/60">Cards that help: </span>{draw.outCards}
              </div>
              <div className="text-white/35 text-xs pl-0.5 italic">{draw.why}</div>
            </div>
          ))}
          <div className="border-t border-white/5 pt-2 flex flex-col gap-1.5 text-xs">
            <div className="text-white/40 leading-relaxed">
              {outsResult.unseenCards} unseen cards in the deck · {outsResult.totalOuts} outs ×{' '}
              {outsResult.multiplier} = <span className="text-amber-300 font-bold">~{outsResult.estimate}% estimate</span>
              {' '}vs <span className="text-white/60">{equity.toFixed(0)}% simulation</span>.
              {' '}
              {Math.abs(outsResult.estimate - equity) <= 6
                ? <span className="text-green-400">Rule of {outsResult.multiplier} was accurate here.</span>
                : <span className="text-white/35">
                    Off by {Math.abs(outsResult.estimate - Math.round(equity))} points — draws can share outs, which the rule doesn&apos;t account for.
                  </span>}
            </div>
          </div>
        </div>
      )}

      {/* Poker concept label */}
      {concept && (
        <div className="bg-white/5 border border-white/10 rounded-xl p-3 flex flex-col gap-1">
          <span className="text-white/40 text-xs uppercase tracking-wider">Poker Concept</span>
          <span className="text-amber-300 font-bold text-sm">{concept.term}</span>
          <span className="text-white/50 text-xs leading-relaxed">{concept.definition}</span>
        </div>
      )}

      {/* Math breakdown */}
      <div className="bg-black/20 rounded-xl p-3 flex flex-col gap-2 text-xs text-white/50 leading-relaxed border border-white/5">
        <div>
          <span className="text-white/70 font-semibold">Equity ({equity.toFixed(0)}%)</span>
          {' — '}
          Estimated from 300 random runouts of the remaining {cardsLeft} card{cardsLeft !== 1 ? 's' : ''}. Your hand won roughly {equity.toFixed(0)} of every 100 simulated hands.
        </div>
        {toCall > 0 ? (
          <div>
            <span className="text-white/70 font-semibold">Pot Odds ({potOdds.toFixed(1)}%)</span>
            {' — '}
            {toCall} ÷ ({pot} + {toCall}) = {toCall} ÷ {pot + toCall} = {potOdds.toFixed(1)}% break-even threshold.
            {' '}
            {equity >= potOdds
              ? <span className="text-green-400">Equity ({equity.toFixed(0)}%) ≥ pot odds → call is +EV.</span>
              : <span className="text-red-400">Equity ({equity.toFixed(0)}%) &lt; pot odds → call is -EV.</span>}
          </div>
        ) : (
          <div>
            <span className="text-white/70 font-semibold">Pot Odds (0%)</span>
            {' — '}
            No bet to call. Checking is free; any equity is upside.
          </div>
        )}
      </div>

      {/* Execute button */}
      <button
        onClick={handleContinue}
        className="w-full py-3 rounded-xl bg-green-800/60 border border-green-700/40 text-green-200 font-bold text-sm hover:bg-green-700/60 transition-colors"
      >
        Play: {chosen ? actionLabel(chosen) : ''} →
      </button>
    </div>
  )
}
