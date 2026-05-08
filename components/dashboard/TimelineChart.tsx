'use client'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Email } from '@/types'

interface Props {
  emails: Email[]
}

export function TimelineChart({ emails }: Props) {
  const counts: Record<string, number> = {}

  for (const e of emails) {
    try {
      const d = new Date(e.date)
      const key = d.toLocaleDateString('de-AT', { day: '2-digit', month: '2-digit' })
      counts[key] = (counts[key] ?? 0) + 1
    } catch {
      // skip invalid dates
    }
  }

  const data = Object.entries(counts)
    .sort((a, b) => {
      const [dayA, monthA] = a[0].split('.').map(Number)
      const [dayB, monthB] = b[0].split('.').map(Number)
      return monthA !== monthB ? monthA - monthB : dayA - dayB
    })
    .slice(-14)
    .map(([date, count]) => ({ date, count }))

  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5">
      <h3 className="text-white font-semibold mb-4">E-Mails pro Tag (letzte 14 Tage)</h3>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis dataKey="date" stroke="#64748b" tick={{ fontSize: 11 }} />
          <YAxis stroke="#64748b" tick={{ fontSize: 11 }} allowDecimals={false} />
          <Tooltip
            contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
            labelStyle={{ color: '#94a3b8' }}
            itemStyle={{ color: '#60a5fa' }}
          />
          <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} name="E-Mails" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
