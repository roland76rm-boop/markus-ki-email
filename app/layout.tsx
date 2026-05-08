import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'MarkusKI — Gmail Dashboard',
  description: 'KI-gestütztes Gmail Dashboard mit automatischer Kategorisierung',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className="h-full">
      <body className="h-full bg-slate-950 antialiased">{children}</body>
    </html>
  )
}
