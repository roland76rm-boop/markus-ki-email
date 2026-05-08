'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Category } from '@/types'
import { LayoutDashboard, Mail, RefreshCw, LogOut } from 'lucide-react'
import { signOut } from 'next-auth/react'

interface Props {
  categories: Category[]
  activeCategory: string | null
  onCategoryClick: (id: string | null) => void
  onSync: () => void
  syncing: boolean
  totalByCategory: Record<string, number>
}

export function Sidebar({ categories, activeCategory, onCategoryClick, onSync, syncing, totalByCategory }: Props) {
  const path = usePathname()

  return (
    <aside className="w-64 flex-shrink-0 bg-slate-900 border-r border-slate-700/50 flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-slate-700/50">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🤖</span>
          <div>
            <h1 className="text-white font-bold text-lg leading-tight">MarkusKI</h1>
            <p className="text-slate-400 text-xs">Gmail Dashboard</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="px-3 py-4 space-y-1">
        <Link
          href="/dashboard"
          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
            path === '/dashboard' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <LayoutDashboard size={16} />
          Übersicht
        </Link>
        <Link
          href="/emails"
          onClick={() => onCategoryClick(null)}
          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
            path === '/emails' && !activeCategory ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Mail size={16} />
          Alle E-Mails
        </Link>
      </nav>

      {/* Categories */}
      <div className="px-3 flex-1 overflow-y-auto">
        <p className="px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">Kategorien</p>
        <div className="space-y-0.5">
          {categories
            .filter(c => (totalByCategory[c.id] ?? 0) > 0)
            .sort((a, b) => (totalByCategory[b.id] ?? 0) - (totalByCategory[a.id] ?? 0))
            .map(cat => (
              <button
                key={cat.id}
                onClick={() => { onCategoryClick(cat.id); window.location.href = '/emails' }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                  activeCategory === cat.id
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span>{cat.icon}</span>
                  <span className="truncate">{cat.name}</span>
                </span>
                {(totalByCategory[cat.id] ?? 0) > 0 && (
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${cat.bgColor} ${cat.textColor}`}>
                    {totalByCategory[cat.id]}
                  </span>
                )}
              </button>
            ))}
        </div>
      </div>

      {/* Footer */}
      <div className="px-3 py-4 border-t border-slate-700/50 space-y-1">
        <button
          onClick={onSync}
          disabled={syncing}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-slate-800 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={16} className={syncing ? 'animate-spin' : ''} />
          {syncing ? 'Lädt...' : 'Sync'}
        </button>
        <button
          onClick={() => signOut({ callbackUrl: '/' })}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
        >
          <LogOut size={16} />
          Abmelden
        </button>
      </div>
    </aside>
  )
}
