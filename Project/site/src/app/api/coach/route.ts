import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic()

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { phase, playerHand, communityCards, action, raiseAmount, pot, toCall, potOdds, equity, playerStack, aiStack } = body

    const handStr = playerHand.join(' ')
    const boardStr = communityCards.length > 0 ? communityCards.join(' ') : 'none yet'
    const actionStr = action === 'raise' ? `raised to ${raiseAmount}` : action === 'call' ? `called ${toCall}` : action

    const prompt = `Poker situation:
- Street: ${phase}
- Your hand: ${handStr}
- Board: ${boardStr}
- Pot: ${pot} chips | To call: ${toCall} chips
- Pot odds: ${potOdds}% (you need at least this much equity to break even on a call)
- Your estimated equity vs. random hand: ${equity}%
- Your stack: ${playerStack} | Opponent stack: ${aiStack}
- You just: ${actionStr}

In 2-3 sentences, explain whether this was the right play and why. Use plain language. Reference the pot odds and equity numbers. Be honest but encouraging.`

    const message = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 150,
      system: 'You are a friendly poker coach helping a beginner learn Texas Hold\'em. Explain decisions in plain language — no jargon without explanation. Keep responses to 2-3 sentences max.',
      messages: [{ role: 'user', content: prompt }],
    })

    const text = message.content[0].type === 'text' ? message.content[0].text : ''
    return NextResponse.json({ message: text })
  } catch (err) {
    console.error('Coach API error:', err)
    return NextResponse.json({ message: 'Coach unavailable — make sure ANTHROPIC_API_KEY is set in .env.local.' }, { status: 500 })
  }
}
