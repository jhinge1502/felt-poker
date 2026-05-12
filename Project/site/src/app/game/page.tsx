'use client'

import { useReducer, useEffect, useState, useCallback, useMemo, useRef } from 'react'
import Link from 'next/link'
import { UserButton } from '@clerk/nextjs'
import {
  GameState,
  ActionType,
  initGame,
  dealNewHand,
  applyAction,
  makeAIDecision,
  BIG_BLIND,
} from '@/lib/poker/engine'
import { calculateEquity, calcPotOdds } from '@/lib/poker/odds'
import { Card } from '@/components/poker/Card'
import { StatsPanel } from '@/components/poker/StatsPanel'
import { CoachPanel } from '@/components/poker/CoachPanel'
import { BettingControls } from '@/components/poker/BettingControls'

type Action =
  | { type: 'NEW_HAND' }
  | { type: 'PLAYER_ACTION'; action: ActionType; raiseTo?: number }
  | { type: 'AI_MOVE' }

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'NEW_HAND':
      return dealNewHand(state)
    case 'PLAYER_ACTION':
      return applyAction(state, 'player', action.action, action.raiseTo)
    case 'AI_MOVE': {
      const decision = makeAIDecision(state)
      return applyAction(state, 'ai', decision.action, decision.raiseTo)
    }
    default:
      return state
  }
}

interface Decision {
  equity: number
  potOdds: number
  action: string
}

export default function GamePage() {
  const [state, dispatch] = useReducer(reducer, initGame())
  const [coachMsg, setCoachMsg] = useState('')
  const [coachLoading, setCoachLoading] = useState(false)
  const decisions = useRef<Decision[]>([])
  const handSaved = useRef(false)

  // Calculate player equity (memoized to avoid recalculating every render)
  const equity = useMemo(() => {
    if (state.playerHand.length < 2) return 50
    return calculateEquity(state.playerHand, state.communityCards, state.deck)
  }, [state.playerHand, state.communityCards, state.deck])

  const toCall = Math.max(0, state.aiStreetBet - state.playerStreetBet)
  const potOdds = calcPotOdds(state.pot, toCall)
  const canCheck = toCall === 0

  // Trigger AI move automatically
  useEffect(() => {
    if (state.activePlayer !== 'ai' || state.phase === 'showdown' || state.phase === 'idle') return
    const timer = setTimeout(() => dispatch({ type: 'AI_MOVE' }), 1000)
    return () => clearTimeout(timer)
  }, [state.activePlayer, state.phase])

  const fetchCoach = useCallback(
    async (action: ActionType, raiseTo?: number) => {
      setCoachLoading(true)
      setCoachMsg('')
      try {
        const res = await fetch('/api/coach', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phase: state.phase,
            playerHand: state.playerHand,
            communityCards: state.communityCards,
            action,
            raiseAmount: raiseTo,
            pot: state.pot,
            toCall,
            potOdds: potOdds.toFixed(1),
            equity: equity.toFixed(1),
            playerStack: state.playerStack,
            aiStack: state.aiStack,
          }),
        })
        const text = await res.text()
        if (!res.ok) {
          setCoachMsg(`Coach error ${res.status}: ${text.slice(0, 120)}`)
          return
        }
        const data = JSON.parse(text)
        setCoachMsg(data.message)
      } catch (err) {
        setCoachMsg(`Coach unavailable: ${err instanceof Error ? err.message : String(err)}`)
      } finally {
        setCoachLoading(false)
      }
    },
    [state, toCall, potOdds, equity]
  )

  // Save hand to Supabase when it ends
  useEffect(() => {
    if (state.phase !== 'showdown' || !state.winner || handSaved.current) return
    handSaved.current = true
    const phaseEnded = state.winnerHandName === 'Fold' ? 'fold' : 'showdown'
    fetch('/api/save-hand', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        result: state.winner === 'player' ? 'win' : state.winner === 'ai' ? 'loss' : 'tie',
        pot_size: state.pot,
        player_hand: state.playerHand,
        community_cards: state.communityCards,
        phase_ended: phaseEnded,
        decisions: decisions.current,
      }),
    }).catch(() => {})
  }, [state.phase, state.winner, state.winnerHandName, state.pot, state.playerHand, state.communityCards])

  const handleAction = useCallback(
    (action: ActionType, raiseTo?: number) => {
      decisions.current = [...decisions.current, { equity, potOdds, action }]
      dispatch({ type: 'PLAYER_ACTION', action, raiseTo })
      fetchCoach(action, raiseTo)
    },
    [fetchCoach, equity, potOdds]
  )

  const isPlayerTurn = state.activePlayer === 'player' && state.phase !== 'showdown' && state.phase !== 'idle'
  const isAIThinking = state.activePlayer === 'ai' && state.phase !== 'showdown' && state.phase !== 'idle'

  const phaseLabel: Record<string, string> = {
    idle: '—',
    preflop: 'Pre-Flop',
    flop: 'Flop',
    turn: 'Turn',
    river: 'River',
    showdown: 'Showdown',
  }

  return (
    <div className="min-h-screen bg-[#0a1a0f] text-white flex flex-col">
      {/* Top bar */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-white/10 bg-black/30">
        <Link href="/" className="font-black text-xl tracking-widest text-green-400 hover:text-green-300">FELT</Link>
        <div className="flex items-center gap-6 text-sm">
          <span className="text-white/50">Hand #{state.handNumber}</span>
          <span className="text-green-400 font-bold">You {state.playerWins}</span>
          <span className="text-white/40">–</span>
          <span className="text-red-400 font-bold">{state.aiWins} AI</span>
          <span className="text-white/30 text-xs uppercase tracking-widest">{phaseLabel[state.phase]}</span>
          <Link href="/stats" className="text-white/50 hover:text-white transition-colors">Stats</Link>
          <UserButton />
        </div>
      </header>

      <main className="flex-1 flex flex-col max-w-3xl mx-auto w-full px-4 py-6 gap-4">

        {/* Table */}
        <div className="relative bg-[#1b5e35] rounded-[3rem] border-4 border-[#8B6914] shadow-[0_0_60px_rgba(0,0,0,0.6)] p-6 flex flex-col gap-5 min-h-[340px]">
          {/* AI side */}
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              {state.aiHand.length > 0
                ? state.aiHand.map((c, i) => (
                    <Card key={i} card={c} faceDown={!state.showAICards} size="sm" />
                  ))
                : null}
            </div>
            <div className="text-right">
              <div className="text-xs text-white/50 uppercase tracking-wider">AI Stack</div>
              <div className="font-bold text-amber-400">{state.aiStack} 🪙</div>
              {isAIThinking && <div className="text-xs text-white/40 animate-pulse mt-1">thinking…</div>}
            </div>
          </div>

          {/* Community cards + pot */}
          <div className="flex flex-col items-center gap-3">
            <div className="flex gap-2 flex-wrap justify-center">
              {[0, 1, 2].map((i) => (
                state.communityCards[i]
                  ? <Card key={i} card={state.communityCards[i]} />
                  : <EmptyCard key={i} label={i === 0 ? 'F' : i === 1 ? 'F' : 'F'} />
              ))}
              {[3].map((i) => (
                state.communityCards[i]
                  ? <Card key={i} card={state.communityCards[i]} />
                  : <EmptyCard key={i} label="T" />
              ))}
              {[4].map((i) => (
                state.communityCards[i]
                  ? <Card key={i} card={state.communityCards[i]} />
                  : <EmptyCard key={i} label="R" />
              ))}
            </div>
            {state.pot > 0 && (
              <div className="bg-black/40 rounded-full px-4 py-1.5 text-amber-400 font-bold text-sm">
                Pot: {state.pot} 🪙
              </div>
            )}
          </div>

          {/* Player side */}
          <div className="flex items-center justify-between">
            <div className="text-left">
              <div className="text-xs text-white/50 uppercase tracking-wider">Your Stack</div>
              <div className="font-bold text-amber-400">{state.playerStack} 🪙</div>
            </div>
            <div className="flex gap-2">
              {state.playerHand.map((c, i) => (
                <Card key={i} card={c} />
              ))}
            </div>
          </div>

          {/* Showdown result */}
          {state.phase === 'showdown' && state.winner && (
            <div className={`absolute inset-x-6 bottom-6 rounded-2xl py-3 px-4 text-center font-bold text-lg ${
              state.winner === 'player' ? 'bg-green-800/90 text-green-200' :
              state.winner === 'ai' ? 'bg-red-900/90 text-red-200' :
              'bg-gray-800/90 text-gray-200'
            }`}>
              {state.winner === 'player' ? `You win! — ${state.winnerHandName}` :
               state.winner === 'ai' ? `AI wins — ${state.winnerHandName}` :
               state.winnerHandName}
            </div>
          )}
        </div>

        {/* Idle / Start state */}
        {state.phase === 'idle' && (
          <button
            onClick={() => { setCoachMsg(''); decisions.current = []; handSaved.current = false; dispatch({ type: 'NEW_HAND' }) }}
            className="w-full py-4 rounded-xl bg-green-700 hover:bg-green-600 font-bold text-lg tracking-wide transition-colors"
          >
            Deal First Hand
          </button>
        )}

        {/* Next hand button */}
        {state.phase === 'showdown' && (
          <button
            onClick={() => { setCoachMsg(''); decisions.current = []; handSaved.current = false; dispatch({ type: 'NEW_HAND' }) }}
            className="w-full py-4 rounded-xl bg-green-700 hover:bg-green-600 font-bold text-lg tracking-wide transition-colors"
          >
            Next Hand →
          </button>
        )}

        {/* Stats panel */}
        {state.phase !== 'idle' && (
          <StatsPanel
            equity={equity}
            potOdds={potOdds}
            pot={state.pot}
            toCall={toCall}
            playerStack={state.playerStack}
            aiStack={state.aiStack}
            phase={phaseLabel[state.phase]}
          />
        )}

        {/* Betting controls */}
        {isPlayerTurn && (
          <BettingControls
            canCheck={canCheck}
            toCall={toCall}
            playerStack={state.playerStack}
            pot={state.pot}
            currentMaxBet={Math.max(state.playerStreetBet, state.aiStreetBet)}
            onFold={() => handleAction('fold')}
            onCheck={() => handleAction('check')}
            onCall={() => handleAction('call')}
            onRaise={(rt) => handleAction('raise', rt)}
            disabled={false}
          />
        )}

        {/* Coach */}
        {state.phase !== 'idle' && (
          <CoachPanel message={coachMsg} loading={coachLoading} />
        )}
      </main>
    </div>
  )
}

function EmptyCard({ label }: { label: string }) {
  return (
    <div className="w-14 h-20 rounded-lg border-2 border-dashed border-white/20 flex items-center justify-center text-white/20 text-xs font-bold">
      {label}
    </div>
  )
}
