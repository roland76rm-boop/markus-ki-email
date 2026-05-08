'use client'
import Link from 'next/link'
import { Email } from '@/types'
import { CategoryBadge } from '@/components/ui/Badge'
import { Paperclip } from 'lucide-react'

interface Props {
  emails: Email[]
}

export function RecentEmails({ emails }: Props) {
  const recent = [...emails]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 8)

  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-semibold">Neueste E-Mails</h3>
        <Link href="/emails" className="text-blue-400 text-sm hover:text-blue-300 transition-colors">
          Alle anzeigen →
        </Link>
      </div>
      <div className="space-y-1">
        {recent.map(email => (
          <Link
            key={email.id}
            href={`/emails/${email.id}`}
            className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-700/50 transition-colors group"
          >
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 mt-0.5"
              style={{ background: email.category.color + '33', color: email.category.color }}
            >
              {(email.fromName || email.from)[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className={`text-sm truncate ${email.isRead ? 'text-slate-400' : 'text-white font-medium'}`}>
                  {email.fromName || email.from}
                </p>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  {email.attachments > 0 && <Paperclip size={12} className="text-slate-500" />}
                  <CategoryBadge cat={email.category} />
                </div>
              </div>
              <p className={`text-sm truncate mt-0.5 ${email.isRead ? 'text-slate-500' : 'text-slate-300'}`}>
                {email.subject}
              </p>
              <p className="text-xs text-slate-600 truncate mt-0.5">{email.snippet}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
