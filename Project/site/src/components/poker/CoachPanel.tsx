'use client'

interface CoachPanelProps {
  message: string
  loading: boolean
}

export function CoachPanel({ message, loading }: CoachPanelProps) {
  return (
    <div className="bg-green-950/60 border border-green-800/50 rounded-xl px-4 py-3 min-h-[72px] flex items-start gap-3">
      <span className="text-2xl mt-0.5 flex-shrink-0">🎓</span>
      <div className="text-sm leading-relaxed text-green-100">
        {loading ? (
          <span className="text-green-400 animate-pulse">Coach is thinking…</span>
        ) : message ? (
          message
        ) : (
          <span className="text-green-600">Make a move — your coach will explain your options.</span>
        )}
      </div>
    </div>
  )
}
