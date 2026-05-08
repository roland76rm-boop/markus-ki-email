'use client'
import { Session } from 'next-auth'
import Image from 'next/image'
import { Bell } from 'lucide-react'

interface Props {
  session: Session
  title: string
  subtitle?: string
}

export function Header({ session, title, subtitle }: Props) {
  return (
    <header className="bg-slate-900/80 backdrop-blur border-b border-slate-700/50 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
      <div>
        <h2 className="text-white font-semibold text-lg">{title}</h2>
        {subtitle && <p className="text-slate-400 text-sm">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        <button className="relative p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
          <Bell size={18} />
        </button>
        <div className="flex items-center gap-2">
          {session.user?.image ? (
            <Image
              src={session.user.image}
              alt={session.user.name ?? ''}
              width={32}
              height={32}
              className="rounded-full ring-2 ring-slate-700"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-semibold">
              {(session.user?.name ?? 'U')[0]}
            </div>
          )}
          <div className="hidden sm:block">
            <p className="text-white text-sm font-medium">{session.user?.name}</p>
            <p className="text-slate-400 text-xs">{session.user?.email}</p>
          </div>
        </div>
      </div>
    </header>
  )
}
