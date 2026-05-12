'use client'

interface StatsPanelProps {
  equity: number
  potOdds: number
  pot: number
  toCall: number
  playerStack: number
  aiStack: number
  phase: string
}

export function StatsPanel({ equity, potOdds, pot, toCall, playerStack, aiStack, phase }: StatsPanelProps) {
  const equityColor = equity > 60 ? 'text-green-400' : equity > 40 ? 'text-yellow-400' : 'text-red-400'
  const edgePositive = equity > potOdds

  return (
    <div className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 flex flex-wrap gap-4 items-center text-sm">
      <Stat
        label="Your Equity"
        value={`${equity.toFixed(0)}%`}
        valueClass={equityColor}
        hint="Chance of winning vs. random hand"
      />
      {toCall > 0 && (
        <Stat
          label="Pot Odds"
          value={`${potOdds.toFixed(0)}%`}
          valueClass="text-white"
          hint="Equity needed to break even on a call"
        />
      )}
      {toCall > 0 && (
        <Stat
          label="Edge"
          value={edgePositive ? `+${(equity - potOdds).toFixed(0)}%` : `${(equity - potOdds).toFixed(0)}%`}
          valueClass={edgePositive ? 'text-green-400' : 'text-red-400'}
          hint={edgePositive ? 'Calling is +EV' : 'Calling is -EV'}
        />
      )}
      <Stat label="Pot" value={`${pot} 🪙`} valueClass="text-amber-400" hint="" />
      <Stat label="Your Stack" value={`${playerStack} 🪙`} valueClass="text-white" hint="" />
      <Stat label="AI Stack" value={`${aiStack} 🪙`} valueClass="text-gray-400" hint="" />
      <span className="ml-auto text-xs uppercase tracking-widest text-white/30 font-bold">{phase}</span>
    </div>
  )
}

function Stat({ label, value, valueClass, hint }: { label: string; value: string; valueClass: string; hint: string }) {
  return (
    <div className="flex flex-col gap-0.5" title={hint}>
      <span className="text-white/40 text-xs uppercase tracking-wider">{label}</span>
      <span className={`font-bold text-base ${valueClass}`}>{value}</span>
    </div>
  )
}
