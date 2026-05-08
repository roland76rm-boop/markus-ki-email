'use client'
import { Email } from '@/types'
import { Mail, MailOpen, Star, Paperclip } from 'lucide-react'

interface Props {
  emails: Email[]
}

export function StatsGrid({ emails }: Props) {
  const total = emails.length
  const unread = emails.filter(e => !e.isRead).length
  const starred = emails.filter(e => e.isStarred).length
  const withAttachments = emails.filter(e => e.attachments > 0).length
  const highPriority = emails.filter(e => e.priority === 'high').length

  const today = new Date().toDateString()
  const todayCount = emails.filter(e => new Date(e.date).toDateString() === today).length

  const stats = [
    { label: 'Gesamt',        value: total,           icon: Mail,       color: 'text-blue-400',   bg: 'bg-blue-500/10' },
    { label: 'Ungelesen',     value: unread,          icon: MailOpen,   color: 'text-amber-400',  bg: 'bg-amber-500/10' },
    { label: 'Heute',         value: todayCount,      icon: Mail,       color: 'text-emerald-400',bg: 'bg-emerald-500/10' },
    { label: 'Markiert',      value: starred,         icon: Star,       color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
    { label: 'Anhänge',       value: withAttachments, icon: Paperclip,  color: 'text-purple-400', bg: 'bg-purple-500/10' },
    { label: 'Hohe Priorität',value: highPriority,    icon: Mail,       color: 'text-red-400',    bg: 'bg-red-500/10' },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {stats.map(s => (
        <div key={s.label} className={`rounded-xl ${s.bg} border border-slate-700/50 p-4`}>
          <div className="flex items-center justify-between mb-2">
            <s.icon size={18} className={s.color} />
          </div>
          <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
          <p className="text-slate-400 text-xs mt-1">{s.label}</p>
        </div>
      ))}
    </div>
  )
}
