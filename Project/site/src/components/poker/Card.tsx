'use client'

import { rankDisplay, suitSymbol, isRedCard } from '@/lib/poker/deck'

interface CardProps {
  card: string
  faceDown?: boolean
  size?: 'sm' | 'md'
}

export function Card({ card, faceDown = false, size = 'md' }: CardProps) {
  const dims = size === 'sm' ? 'w-10 h-14 text-xs' : 'w-14 h-20 text-sm'

  if (faceDown) {
    return (
      <div className={`${dims} rounded-lg border-2 border-blue-700 bg-blue-900 flex items-center justify-center shadow-md`}>
        <span className="text-blue-400 text-lg">🂠</span>
      </div>
    )
  }

  const rank = rankDisplay(card)
  const suit = suitSymbol(card)
  const red = isRedCard(card)
  const color = red ? 'text-red-600' : 'text-gray-900'

  return (
    <div className={`${dims} rounded-lg border-2 border-gray-200 bg-white flex flex-col justify-between p-1 shadow-md select-none`}>
      <div className={`font-bold leading-none ${color}`}>{rank}<br />{suit}</div>
      <div className={`text-center text-2xl leading-none ${color}`}>{suit}</div>
      <div className={`font-bold leading-none self-end rotate-180 ${color}`}>{rank}<br />{suit}</div>
    </div>
  )
}
