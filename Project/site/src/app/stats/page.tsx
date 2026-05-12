import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { UserButton } from '@clerk/nextjs'
import { createSupabaseClient } from '@/lib/supabase/client'

interface Hand {
  id: string
  created_at: string
  result: string
  pot_size: number
  player_hand: string[]
  community_cards: string[]
  phase_ended: string
  total_decisions: number
  folds_when_ahead: number
  calls_when_behind: number
  correct_decisions: number
}

function riskLabel(score: number) {
  if (score >= 65) return { label: 'Too Tight', color: 'text-blue-400', desc: "You fold too often when you have the edge. Trust your equity — when you're ahead, stay in." }
  if (score >= 40) return { label: 'Balanced', color: 'text-green-400', desc: "Good balance. You fold when behind and call when ahead most of the time." }
  if (score >= 20) return { label: 'Slightly Loose', color: 'text-yellow-400', desc: "You call a few too many losing spots. Pay closer attention to pot odds before calling." }
  return { label: 'Too Loose', color: 'text-red-400', desc: "You call too often when the math says fold. Tighten up and respect pot odds." }
}

function suitSymbol(card: string) {
  return ({ h: '♥', d: '♦', c: '♣', s: '♠' } as Record<string, string>)[card?.[1]] ?? ''
}

function isRed(card: string) {
  return card?.[1] === 'h' || card?.[1] === 'd'
}

export default async function StatsPage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  const supabase = createSupabaseClient()
  const { data: hands } = await supabase
    .from('hands')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50)

  const allHands = (hands ?? []) as Hand[]
  const total = allHands.length
  const wins = allHands.filter(h => h.result === 'win').length
  const losses = allHands.filter(h => h.result === 'loss').length
  const ties = allHands.filter(h => h.result === 'tie').length
  const showdowns = allHands.filter(h => h.phase_ended === 'showdown').length

  const winRate = total > 0 ? Math.round((wins / total) * 100) : 0

  const totalFoldsAhead = allHands.reduce((s, h) => s + (h.folds_when_ahead ?? 0), 0)
  const totalCallsBehind = allHands.reduce((s, h) => s + (h.calls_when_behind ?? 0), 0)
  const totalCorrect = allHands.reduce((s, h) => s + (h.correct_decisions ?? 0), 0)
  const totalClear = totalFoldsAhead + totalCallsBehind + totalCorrect
  const riskScore = totalClear > 0 ? Math.round((totalFoldsAhead / totalClear) * 100) : 50
  const risk = riskLabel(riskScore)

  return (
    <div className="min-h-screen bg-[#0a1a0f] text-white">
      <header className="flex items-center justify-between px-6 py-3 border-b border-white/10 bg-black/30">
        <Link href="/" className="font-black text-xl tracking-widest text-green-400">FELT</Link>
        <div className="flex items-center gap-4">
          <Link href="/game" className="text-sm text-white/60 hover:text-white transition-colors">Play</Link>
          <span className="text-sm text-green-400 font-bold">Stats</span>
          <UserButton />
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 flex flex-col gap-6">
        <h1 className="text-3xl font-black">Your Stats</h1>

        {total === 0 ? (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center text-white/50">
            No hands played yet. <Link href="/game" className="text-green-400 underline">Play your first hand →</Link>
          </div>
        ) : (
          <>
            {/* Summary cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard label="Hands Played" value={String(total)} />
              <StatCard label="Win Rate" value={`${winRate}%`} valueClass={winRate >= 50 ? 'text-green-400' : 'text-red-400'} />
              <StatCard label="Showdown Rate" value={total > 0 ? `${Math.round((showdowns / total) * 100)}%` : '—'} />
              <StatCard label="Wins / Losses" value={`${wins} / ${losses}`} />
            </div>

            {/* Risk aversion score */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-white/60 text-sm uppercase tracking-wider">Risk Profile</span>
                <span className={`font-black text-lg ${risk.color}`}>{risk.label}</span>
              </div>
              <div className="relative h-3 bg-white/10 rounded-full mb-3">
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-red-500 via-green-500 to-blue-500"
                  style={{ width: '100%', opacity: 0.3 }}
                />
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-2 border-green-400 shadow"
                  style={{ left: `calc(${riskScore}% - 8px)` }}
                />
              </div>
              <div className="flex justify-between text-xs text-white/30 mb-3">
                <span>Too Loose</span>
                <span>Balanced</span>
                <span>Too Tight</span>
              </div>
              <p className="text-sm text-white/60 leading-relaxed">{risk.desc}</p>
              <div className="mt-3 flex gap-4 text-xs text-white/40">
                <span>Folded when ahead: <strong className="text-white/70">{totalFoldsAhead}</strong></span>
                <span>Called when behind: <strong className="text-white/70">{totalCallsBehind}</strong></span>
                <span>Correct plays: <strong className="text-white/70">{totalCorrect}</strong></span>
              </div>
            </div>

            {/* Win breakdown */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-green-950/40 border border-green-800/40 rounded-xl p-4 text-center">
                <div className="text-3xl font-black text-green-400">{wins}</div>
                <div className="text-xs text-white/40 mt-1 uppercase tracking-wider">Wins</div>
              </div>
              <div className="bg-red-950/40 border border-red-800/40 rounded-xl p-4 text-center">
                <div className="text-3xl font-black text-red-400">{losses}</div>
                <div className="text-xs text-white/40 mt-1 uppercase tracking-wider">Losses</div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
                <div className="text-3xl font-black text-white/50">{ties}</div>
                <div className="text-xs text-white/40 mt-1 uppercase tracking-wider">Ties</div>
              </div>
            </div>

            {/* Recent hands */}
            <div>
              <h2 className="text-lg font-bold mb-3">Recent Hands</h2>
              <div className="flex flex-col gap-2">
                {allHands.slice(0, 10).map((h) => (
                  <div key={h.id} className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 flex items-center gap-4">
                    <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded-full ${
                      h.result === 'win' ? 'bg-green-900/60 text-green-400' :
                      h.result === 'loss' ? 'bg-red-900/60 text-red-400' :
                      'bg-white/10 text-white/50'
                    }`}>{h.result}</span>
                    <div className="flex gap-1">
                      {(h.player_hand ?? []).map((c, i) => (
                        <span key={i} className={`text-sm font-bold ${isRed(c) ? 'text-red-400' : 'text-white'}`}>
                          {c[0] === 'T' ? '10' : c[0]}{suitSymbol(c)}
                        </span>
                      ))}
                    </div>
                    <span className="text-white/30 text-xs">{h.phase_ended}</span>
                    <span className="ml-auto text-amber-400 text-sm font-bold">{h.pot_size} 🪙</span>
                    <span className="text-white/20 text-xs">{new Date(h.created_at).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}

function StatCard({ label, value, valueClass = 'text-white' }: { label: string; value: string; valueClass?: string }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-4">
      <div className="text-white/40 text-xs uppercase tracking-wider mb-1">{label}</div>
      <div className={`text-2xl font-black ${valueClass}`}>{value}</div>
    </div>
  )
}
