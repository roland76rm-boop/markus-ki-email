'use client'
import { useState } from 'react'
import { Email } from '@/types'
import { CategoryBadge, PriorityBadge } from '@/components/ui/Badge'
import { Archive, Star, StarOff, CheckCheck, Paperclip, ArrowLeft, ExternalLink } from 'lucide-react'
import Link from 'next/link'

interface Props {
  email: Email
}

export function EmailDetailView({ email: initial }: Props) {
  const [email, setEmail] = useState(initial)
  const [acting, setActing] = useState<string | null>(null)

  async function doAction(action: 'archive' | 'star' | 'unstar' | 'markRead') {
    setActing(action)
    await fetch(`/api/emails/${email.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    })
    if (action === 'star') setEmail(e => ({ ...e, isStarred: true }))
    if (action === 'unstar') setEmail(e => ({ ...e, isStarred: false }))
    if (action === 'markRead') setEmail(e => ({ ...e, isRead: true }))
    setActing(null)
  }

  const date = (() => {
    try { return new Date(email.date).toLocaleString('de-AT', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) }
    catch { return email.date }
  })()

  return (
    <div className="flex flex-col h-full bg-slate-900">
      {/* Top bar */}
      <div className="px-6 py-4 border-b border-slate-700/50 flex items-center gap-4">
        <Link href="/emails" className="text-slate-400 hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div className="flex-1" />
        <div className="flex items-center gap-2">
          <button
            onClick={() => doAction(email.isStarred ? 'unstar' : 'star')}
            disabled={acting !== null}
            className="p-2 rounded-lg text-slate-400 hover:text-yellow-400 hover:bg-slate-800 transition-colors disabled:opacity-50"
            title={email.isStarred ? 'Markierung entfernen' : 'Markieren'}
          >
            {email.isStarred ? <Star size={18} className="fill-yellow-400 text-yellow-400" /> : <StarOff size={18} />}
          </button>
          {!email.isRead && (
            <button
              onClick={() => doAction('markRead')}
              disabled={acting !== null}
              className="p-2 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-slate-800 transition-colors disabled:opacity-50"
              title="Als gelesen markieren"
            >
              <CheckCheck size={18} />
            </button>
          )}
          <button
            onClick={() => doAction('archive')}
            disabled={acting !== null}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm bg-slate-700 text-slate-300 hover:bg-slate-600 hover:text-white transition-colors disabled:opacity-50"
          >
            <Archive size={14} />
            Archivieren
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-8 py-6 max-w-4xl mx-auto w-full">
        {/* Subject */}
        <h1 className="text-2xl font-bold text-white mb-4">{email.subject}</h1>

        {/* Meta */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <CategoryBadge cat={email.category} />
          <PriorityBadge priority={email.priority} />
          {email.attachments > 0 && (
            <span className="flex items-center gap-1 text-xs text-slate-400">
              <Paperclip size={12} />
              {email.attachments} Anhang{email.attachments > 1 ? 'e' : ''}
            </span>
          )}
        </div>

        {/* From / To / Date */}
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 mb-6 space-y-2">
          <div className="flex gap-3 items-start">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
              style={{ background: email.category.color + '25', color: email.category.color }}
            >
              {(email.fromName || email.from)[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white font-medium">{email.fromName || email.from}</p>
                  <p className="text-slate-400 text-sm">{email.from}</p>
                </div>
                <p className="text-slate-500 text-sm">{date}</p>
              </div>
              {email.to && <p className="text-slate-500 text-xs mt-1">An: {email.to}</p>}
            </div>
          </div>
        </div>

        {/* AI Summary */}
        {email.aiSummary && (
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-2 mb-1">
              <span>✨</span>
              <span className="text-blue-400 text-xs font-semibold uppercase tracking-wider">KI-Zusammenfassung</span>
            </div>
            <p className="text-blue-200 text-sm">{email.aiSummary}</p>
          </div>
        )}

        {/* Body */}
        <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-6">
          {email.body ? (
            <div className="prose prose-invert prose-sm max-w-none">
              <pre className="whitespace-pre-wrap text-slate-300 text-sm font-sans leading-relaxed">
                {email.body.slice(0, 5000)}{email.body.length > 5000 ? '\n\n[...]' : ''}
              </pre>
            </div>
          ) : (
            <div className="text-slate-400 italic">
              <p>{email.snippet}</p>
              <p className="mt-4 text-xs flex items-center gap-1">
                <ExternalLink size={12} />
                Vollständigen Text in Gmail öffnen
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
