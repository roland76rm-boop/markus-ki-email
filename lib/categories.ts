import { Category } from '@/types'

export const BASE_CATEGORIES: Category[] = [
  { id: 'rechnung',    name: 'Rechnung',    color: '#f59e0b', bgColor: 'bg-amber-500/20',   textColor: 'text-amber-400',  icon: '🧾' },
  { id: 'newsletter',  name: 'Newsletter',  color: '#8b5cf6', bgColor: 'bg-violet-500/20',  textColor: 'text-violet-400', icon: '📰' },
  { id: 'arbeit',      name: 'Arbeit',      color: '#3b82f6', bgColor: 'bg-blue-500/20',    textColor: 'text-blue-400',   icon: '💼' },
  { id: 'privat',      name: 'Privat',      color: '#10b981', bgColor: 'bg-emerald-500/20', textColor: 'text-emerald-400',icon: '👤' },
  { id: 'shopping',    name: 'Shopping',    color: '#ec4899', bgColor: 'bg-pink-500/20',    textColor: 'text-pink-400',   icon: '🛍️' },
  { id: 'reisen',      name: 'Reisen',      color: '#06b6d4', bgColor: 'bg-cyan-500/20',    textColor: 'text-cyan-400',   icon: '✈️' },
  { id: 'finanzen',    name: 'Bank/Finanzen',color: '#22c55e',bgColor: 'bg-green-500/20',   textColor: 'text-green-400',  icon: '🏦' },
  { id: 'spam',        name: 'Spam',        color: '#ef4444', bgColor: 'bg-red-500/20',     textColor: 'text-red-400',    icon: '🚫' },
  { id: 'finanzamt',   name: 'Finanzamt',   color: '#f97316', bgColor: 'bg-orange-500/20',  textColor: 'text-orange-400', icon: '🏛️' },
  { id: 'svs',         name: 'SVS',         color: '#a855f7', bgColor: 'bg-purple-500/20',  textColor: 'text-purple-400', icon: '🏥' },
  { id: 'ki',          name: 'KI',          color: '#14b8a6', bgColor: 'bg-teal-500/20',    textColor: 'text-teal-400',   icon: '🤖' },
  { id: 'sonstiges',   name: 'Sonstiges',   color: '#64748b', bgColor: 'bg-slate-500/20',   textColor: 'text-slate-400',  icon: '📋' },
]

const EXTRA_COLORS = [
  { color: '#f43f5e', bgColor: 'bg-rose-500/20',    textColor: 'text-rose-400'    },
  { color: '#d946ef', bgColor: 'bg-fuchsia-500/20', textColor: 'text-fuchsia-400' },
  { color: '#0ea5e9', bgColor: 'bg-sky-500/20',     textColor: 'text-sky-400'     },
  { color: '#84cc16', bgColor: 'bg-lime-500/20',    textColor: 'text-lime-400'    },
]

let colorIdx = 0

export function makeCategory(name: string): Category {
  const c = EXTRA_COLORS[colorIdx % EXTRA_COLORS.length]
  colorIdx++
  return {
    id: name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
    name,
    ...c,
    icon: '📌',
    isCustom: true,
  }
}

export function getCategoryById(id: string, extra: Category[] = []): Category {
  return (
    [...BASE_CATEGORIES, ...extra].find(c => c.id === id) ??
    BASE_CATEGORIES.find(c => c.id === 'sonstiges')!
  )
}
