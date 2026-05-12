import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { createSupabaseClient } from '@/lib/supabase/client'

interface Decision {
  equity: number
  potOdds: number
  action: string
}

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { result, pot_size, player_hand, community_cards, phase_ended, decisions } = body

  let total_decisions = decisions.length
  let folds_when_ahead = 0
  let calls_when_behind = 0
  let correct_decisions = 0

  for (const d of decisions as Decision[]) {
    const edge = d.equity - d.potOdds
    const hasEdge = edge > 5 && d.potOdds > 0
    const isBehind = edge < -5 && d.potOdds > 0

    if (hasEdge) {
      d.action === 'fold' ? folds_when_ahead++ : correct_decisions++
    } else if (isBehind) {
      d.action === 'fold' ? correct_decisions++ : calls_when_behind++
    }
  }

  const supabase = createSupabaseClient()
  const { error } = await supabase.from('hands').insert({
    user_id: userId,
    result,
    pot_size,
    player_hand,
    community_cards,
    phase_ended,
    total_decisions,
    folds_when_ahead,
    calls_when_behind,
    correct_decisions,
  })

  if (error) {
    console.error('Supabase error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
