'use client'
import { Email } from '@/types'

interface Props {
  emails: Email[]
}

export function TopSenders({ emails }: Props) {
  const counts: Record<string, { name: string; count: number }> = {}
  for (const e of emails) {
    if (!counts[e.from]) counts[e.from] = { name: e.fromName || e.from, count: 0 }
    counts[e.from].count++
  }

  const senders = Object.entries(counts)
    .map(([email, v]) => ({ email, ...v }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8)

  const max = senders[0]?.count ?? 1

  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5">
      <h3 className="text-white font-semibold mb-4">Top Absender</h3>
      <div className="space-y-3">
        {senders.map(s => (
          <div key={s.email}>
            <div className="flex justify-between items-center mb-1">
              <div className="min-w-0">
                <p className="text-slate-200 text-sm truncate">{s.name}</p>
                <p className="text-slate-500 text-xs truncate">{s.email}</p>
              </div>
              <span className="text-slate-400 text-sm ml-2 flex-shrink-0">{s.count}</span>
            </div>
            <div className="h-1 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full"
                style={{ width: `${(s.count / max) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
