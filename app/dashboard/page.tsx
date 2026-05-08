import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { AppShell } from '@/components/layout/AppShell'
import { DashboardContent } from './DashboardContent'

export default async function DashboardPage() {
  const session = await auth()
  if (!session) redirect('/')

  return (
    <AppShell session={session} title="Übersicht" subtitle="Deine Gmail-Zusammenfassung">
      <DashboardContent />
    </AppShell>
  )
}
