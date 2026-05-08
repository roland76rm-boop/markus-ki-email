import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { AppShell } from '@/components/layout/AppShell'
import { EmailsContent } from './EmailsContent'

export default async function EmailsPage() {
  const session = await auth()
  if (!session) redirect('/')

  return (
    <AppShell session={session} title="E-Mails" subtitle="Alle kategorisierten E-Mails">
      <EmailsContent />
    </AppShell>
  )
}
