'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Email, Category } from '@/types'
import { CategoryBadge, PriorityBadge } from '@/components/ui/Badge'
import { Star, Paperclip, Search, X } from 'lucide-react'

interface Props {
  emails: Email[]
  categories: Category[]
  activeCategory: string | null
  onCategoryChange: (id: string | null) => void
}

function formatDate(dateStr: string) {
  try {
    const d = new Date(dateStr)
    const now = new Date()
    const diff = now.getTime() - d.getTime()
    if (diff < 86400000) return d.toLocaleTimeString('de-AT', { hour: '2-digit', minute: '2-digit' })
    if (diff < 7 * 86400000) return d.toLocaleDateString('de-AT', { weekday: 'short' })
    return d.toLocaleDateString('de-AT', { day: '2-digit', month: '2-digit' })
  } catch {
    return ''
  }
}

export function EmailListView({ emails, categories, activeCategory, onCategoryChange }: Props) {
  const [search, setSearch] = useState('')

  const filtered = emails.filter(e => {
    const matchCat = !activeCategory || e.category.id === activeCategory
    const q = search.toLowerCase()
    const matchSearch = !q || e.subject.toLowerCase().includes(q) ||
      e.from.toLowerCase().includes(q) || e.fromName.toLowerCase().includes(q) ||
      e.snippet.toLowerCase().includes(q)
    return matchCat && matchSearch
  })

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="px-6 py-4 border-b border-slate-700/50 space-y-3">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Suche nach Absender, Betreff..."
            className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
              <X size={14} />
            </button>
          )}
        </div>

        {/* Category filters */}
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => onCategoryChange(null)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              !activeCategory ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-400 hover:text-white'
            }`}
          >
            Alle ({emails.length})
          </button>
          {categories
            .filter(c => emails.some(e => e.category.id === c.id))
            .sort((a, b) =>
              emails.filter(e => e.category.id === b.id).length -
              emails.filter(e => e.category.id === a.id).length
            )
            .map(cat => {
              const count = emails.filter(e => e.category.id === cat.id).length
              return (
                <button
                  key={cat.id}
                  onClick={() => onCategoryChange(cat.id)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    activeCategory === cat.id
                      ? 'ring-2 ring-offset-1 ring-offset-slate-900'
                      : 'hover:opacity-80'
                  } ${cat.bgColor} ${cat.textColor}`}
                >
                  {cat.icon} {cat.name} ({count})
                </button>
              )
            })}
        </div>
      </div>

      {/* Count */}
      <div className="px-6 py-2 text-xs text-slate-500 border-b border-slate-700/30">
        {filtered.length} E-Mail{filtered.length !== 1 ? 's' : ''}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-700/30">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500">
            <span className="text-4xl mb-3">📭</span>
            <p>Keine E-Mails gefunden</p>
          </div>
        ) : (
          filtered.map(email => (
            <Link
              key={email.id}
              href={`/emails/${email.id}`}
              className="flex items-start gap-4 px-6 py-4 hover:bg-slate-800/50 transition-colors group"
            >
              {/* Avatar */}
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5"
                style={{ background: email.category.color + '25', color: email.category.color }}
              >
                {(email.fromName || email.from)[0].toUpperCase()}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      {!email.isRead && <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />}
                      <p className={`text-sm truncate ${email.isRead ? 'text-slate-400' : 'text-white font-semibold'}`}>
                        {email.fromName || email.from}
                      </p>
                    </div>
                    <p className={`text-sm truncate ${email.isRead ? 'text-slate-500' : 'text-slate-200'}`}>
                      {email.subject}
                    </p>
                    <p className="text-xs text-slate-600 truncate mt-0.5">{email.snippet}</p>
                    {email.aiSummary && (
                      <p className="text-xs text-blue-400/70 truncate mt-1 italic">
                        ✨ {email.aiSummary}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                    <span className="text-xs text-slate-500">{formatDate(email.date)}</span>
                    <div className="flex items-center gap-1.5">
                      {email.isStarred && <Star size={12} className="text-yellow-400 fill-yellow-400" />}
                      {email.attachments > 0 && <Paperclip size={12} className="text-slate-500" />}
                      <CategoryBadge cat={email.category} />
                    </div>
                    <PriorityBadge priority={email.priority} />
                  </div>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  )
}
