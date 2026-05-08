'use client'
import { useState, useEffect, useCallback, createContext, useContext } from 'react'
import { Session } from 'next-auth'
import { Email, Category } from '@/types'
import { BASE_CATEGORIES } from '@/lib/categories'
import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'

interface AppCtx {
  emails: Email[]
  categories: Category[]
  loading: boolean
  syncing: boolean
  activeCategory: string | null
  setActiveCategory: (id: string | null) => void
  refresh: () => void
}

const Ctx = createContext<AppCtx | null>(null)
export const useApp = () => useContext(Ctx)!

interface Props {
  session: Session
  children: React.ReactNode
  title: string
  subtitle?: string
}

export function AppShell({ session, children, title, subtitle }: Props) {
  const [emails, setEmails] = useState<Email[]>([])
  const [categories, setCategories] = useState<Category[]>(BASE_CATEGORIES)
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  const fetchEmails = useCallback(async (force = false) => {
    setSyncing(force)
    if (!force) setLoading(true)
    try {
      const url = `/api/emails?limit=80${force ? '&refresh=1' : ''}`
      const res = await fetch(url)
      const data = await res.json() as { emails: Email[] }
      setEmails(data.emails ?? [])

      // Merge any custom categories from returned emails
      const seen = new Map<string, Category>()
      for (const e of data.emails ?? []) {
        if (!seen.has(e.category.id)) seen.set(e.category.id, e.category)
      }
      setCategories(prev => {
        const merged = [...prev]
        for (const [id, cat] of seen) {
          if (!merged.some(c => c.id === id)) merged.push(cat)
        }
        return merged
      })
    } finally {
      setLoading(false)
      setSyncing(false)
    }
  }, [])

  useEffect(() => { fetchEmails() }, [fetchEmails])

  const totalByCategory: Record<string, number> = {}
  for (const e of emails) {
    totalByCategory[e.category.id] = (totalByCategory[e.category.id] ?? 0) + 1
  }

  return (
    <Ctx.Provider value={{ emails, categories, loading, syncing, activeCategory, setActiveCategory, refresh: () => fetchEmails(true) }}>
      <div className="flex h-screen bg-slate-950 text-white overflow-hidden">
        <Sidebar
          categories={categories}
          activeCategory={activeCategory}
          onCategoryClick={setActiveCategory}
          onSync={() => fetchEmails(true)}
          syncing={syncing}
          totalByCategory={totalByCategory}
        />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header session={session} title={title} subtitle={subtitle} />
          <main className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-400">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-4 border-slate-700 border-t-blue-500 animate-spin" />
                </div>
                <div className="text-center">
                  <p className="font-medium">E-Mails werden geladen & kategorisiert</p>
                  <p className="text-sm text-slate-600 mt-1">Claude analysiert deine Inbox...</p>
                </div>
              </div>
            ) : children}
          </main>
        </div>
      </div>
    </Ctx.Provider>
  )
}
