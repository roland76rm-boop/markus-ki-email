'use client'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { Email } from '@/types'

interface Props {
  emails: Email[]
}

export function CategoryChart({ emails }: Props) {
  const counts: Record<string, { count: number; color: string; name: string }> = {}

  for (const e of emails) {
    const key = e.category.id
    if (!counts[key]) counts[key] = { count: 0, color: e.category.color, name: e.category.name }
    counts[key].count++
  }

  const data = Object.entries(counts)
    .map(([, v]) => ({ name: v.name, value: v.count, color: v.color }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10)

  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5">
      <h3 className="text-white font-semibold mb-4">Kategorien</h3>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={2}
            dataKey="value"
          >
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
            labelStyle={{ color: '#94a3b8' }}
            itemStyle={{ color: '#f8fafc' }}
          />
          <Legend
            formatter={(value) => <span className="text-slate-300 text-xs">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
