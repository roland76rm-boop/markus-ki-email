'use client'
import { Category } from '@/types'

export function CategoryBadge({ cat }: { cat: Category }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cat.bgColor} ${cat.textColor}`}
    >
      <span>{cat.icon}</span>
      {cat.name}
    </span>
  )
}

export function PriorityBadge({ priority }: { priority: 'high' | 'medium' | 'low' }) {
  const map = {
    high:   'bg-red-500/20 text-red-400',
    medium: 'bg-amber-500/20 text-amber-400',
    low:    'bg-slate-500/20 text-slate-400',
  }
  const label = { high: 'Hoch', medium: 'Mittel', low: 'Niedrig' }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${map[priority]}`}>
      {label[priority]}
    </span>
  )
}
