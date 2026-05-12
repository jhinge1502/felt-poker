import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { action, raiseAmount, pot, toCall, potOdds, equity } = body

  const eq = parseFloat(equity)
  const po = parseFloat(potOdds)
  const edge = eq - po

  const message = buildCoachMessage({ action, raiseAmount, pot, toCall, potOdds: po, equity: eq, edge })
  return NextResponse.json({ message })
}

function buildCoachMessage({
  action,
  raiseAmount,
  pot,
  toCall,
  potOdds,
  equity,
  edge,
}: {
  action: string
  raiseAmount?: number
  pot: number
  toCall: number
  potOdds: number
  equity: number
  edge: number
}): string {
  if (action === 'fold') {
    if (toCall === 0) {
      return `Folding when you can check for free is almost always a mistake — you give up your cards without spending any chips. Even a weak hand should check here and see the next card for free.`
    }
    if (equity > potOdds + 10) {
      return `Tough fold here — your equity of ${equity.toFixed(0)}% was well above the ${potOdds.toFixed(0)}% you needed to break even on the call. Folding when you're a mathematical favourite costs you money over time.`
    }
    if (equity > potOdds) {
      return `This was a close fold. Your equity (${equity.toFixed(0)}%) was slightly above your pot odds (${potOdds.toFixed(0)}%), so calling would have been a small edge. Tight is fine early on, but in the long run you want to call when the math is in your favour.`
    }
    return `Good fold. Your equity of ${equity.toFixed(0)}% was below the ${potOdds.toFixed(0)}% you needed to break even — meaning calling would have lost you money on average. Folding here was the right mathematical play.`
  }

  if (action === 'check') {
    if (equity > 65) {
      return `You checked with ${equity.toFixed(0)}% equity — a strong hand. Consider betting here instead to build the pot. When you're ahead, you want to get more chips in, not give your opponent a free card.`
    }
    if (equity > 45) {
      return `Checking with ${equity.toFixed(0)}% equity is reasonable — you're around even odds and keeping the pot small is fine. If you bet and get raised, you'd be in a tough spot.`
    }
    return `Good check. With only ${equity.toFixed(0)}% equity you're behind on average, so taking a free card makes sense. No need to put chips in when the odds aren't in your favour.`
  }

  if (action === 'call') {
    if (edge > 15) {
      return `Great call. Your equity of ${equity.toFixed(0)}% was ${edge.toFixed(0)} points above the ${potOdds.toFixed(0)}% you needed to break even — that's a strong edge. Calling (or even raising) here was clearly correct.`
    }
    if (edge > 0) {
      return `Solid call. Your equity (${equity.toFixed(0)}%) slightly exceeds your pot odds (${potOdds.toFixed(0)}%), making this a +EV play. Any time your equity beats your pot odds, calling is mathematically profitable in the long run.`
    }
    if (edge > -8) {
      return `This call was borderline. Your equity (${equity.toFixed(0)}%) was just below the ${potOdds.toFixed(0)}% needed to break even. It's close, but mathematically you're paying slightly too much for the hand you have.`
    }
    return `This call was too loose. Your equity of ${equity.toFixed(0)}% was significantly below the ${potOdds.toFixed(0)}% pot odds — meaning you're paying more for this call than your hand is worth. A fold would have saved chips here.`
  }

  if (action === 'raise') {
    if (equity > 60) {
      return `Great raise — with ${equity.toFixed(0)}% equity you have a strong hand, and raising builds the pot in your favour. You want to get more chips in when you're ahead. Well played.`
    }
    if (equity > 45) {
      return `Raising with ${equity.toFixed(0)}% equity is a semi-bluff — you have some equity but aren't a big favourite. This can work, but be ready to face a re-raise. It puts pressure on your opponent, which is the point.`
    }
    return `Raising with only ${equity.toFixed(0)}% equity is a bluff. It can work if your opponent folds, but if called you're behind. Bluffs are part of poker — just make sure the story you're telling is believable.`
  }

  return `Pot: ${pot} chips. Your equity: ${equity.toFixed(0)}%. Keep watching the pot odds vs equity — when equity beats pot odds, you have a reason to stay in.`
}

