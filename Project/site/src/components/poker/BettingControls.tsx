'use client'

import { useState } from 'react'

interface BettingControlsProps {
  canCheck: boolean
  toCall: number
  playerStack: number
  pot: number
  currentMaxBet: number
  onFold: () => void
  onCheck: () => void
  onCall: () => void
  onRaise: (raiseTo: number) => void
  disabled: boolean
}

export function BettingControls({
  canCheck,
  toCall,
  playerStack,
  pot,
  currentMaxBet,
  onFold,
  onCheck,
  onCall,
  onRaise,
  disabled,
}: BettingControlsProps) {
  const minRaise = currentMaxBet + 20  // min raise: current bet + big blind
  const potRaise = currentMaxBet + pot  // pot-sized raise total
  const maxRaise = currentMaxBet + playerStack

  const [raiseAmount, setRaiseAmount] = useState(Math.min(potRaise, maxRaise))
  const canRaise = playerStack > toCall

  const handleRaise = () => {
    onRaise(Math.max(minRaise, raiseAmount))
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={onFold}
          disabled={disabled}
          className="flex-1 min-w-[80px] py-3 rounded-xl bg-red-900/60 border border-red-700/50 text-red-300 font-bold text-sm hover:bg-red-800/60 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Fold
        </button>

        {canCheck ? (
          <button
            onClick={onCheck}
            disabled={disabled}
            className="flex-1 min-w-[80px] py-3 rounded-xl bg-blue-900/60 border border-blue-700/50 text-blue-300 font-bold text-sm hover:bg-blue-800/60 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Check
          </button>
        ) : (
          <button
            onClick={onCall}
            disabled={disabled || playerStack === 0}
            className="flex-1 min-w-[80px] py-3 rounded-xl bg-blue-900/60 border border-blue-700/50 text-blue-300 font-bold text-sm hover:bg-blue-800/60 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Call {toCall} 🪙
          </button>
        )}

        {canRaise && (
          <button
            onClick={handleRaise}
            disabled={disabled}
            className="flex-1 min-w-[80px] py-3 rounded-xl bg-amber-700/60 border border-amber-600/50 text-amber-200 font-bold text-sm hover:bg-amber-600/60 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Raise to {Math.max(minRaise, raiseAmount)} 🪙
          </button>
        )}
      </div>

      {canRaise && (
        <div className="flex items-center gap-3">
          <span className="text-xs text-white/40 w-8">{minRaise}</span>
          <input
            type="range"
            min={minRaise}
            max={maxRaise}
            value={raiseAmount}
            onChange={(e) => setRaiseAmount(Number(e.target.value))}
            className="flex-1 accent-amber-500"
            disabled={disabled}
          />
          <span className="text-xs text-white/40 w-12 text-right">{maxRaise}</span>
        </div>
      )}
    </div>
  )
}
