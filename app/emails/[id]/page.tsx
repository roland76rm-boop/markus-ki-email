import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { AppShell } from '@/components/layout/AppShell'
import { EmailDetailView } from '@/components/emails/EmailDetailView'
import { getGmailClient, parseFrom, decodeBody, getHeader } from '@/lib/gmail'
import { categorizeEmail } from '@/lib/claude'
import { getCategoryById } from '@/lib/categories'
import { Email } from '@/types'

interface Props {
  params: Promise<{ id: string }>
}

export default async function EmailDetailPage({ params }: Props) {
  const session = await auth()
  if (!session?.accessToken) redirect('/')

  const { id } = await params
  const gmail = getGmailClient(session.accessToken)

  let email: Email
  try {
    const detail = await gmail.users.messages.get({ userId: 'me', id, format: 'full' })
    const headers = detail.data.payload?.headers ?? []
    const from = getHeader(headers, 'From')
    const subject = getHeader(headers, 'Subject') || '(kein Betreff)'
    const { name: fromName, email: fromEmail } = parseFrom(from)
    const snippet = detail.data.snippet ?? ''
    const body = detail.data.payload
      ? decodeBody(detail.data.payload as Parameters<typeof decodeBody>[0])
      : ''
    const result = await categorizeEmail(fromEmail, subject, snippet)
    const categoryObj = getCategoryById(result.categoryId)

    email = {
      id,
      threadId: detail.data.threadId ?? '',
      from: fromEmail,
      fromName,
      to: getHeader(headers, 'To'),
      subject,
      snippet,
      body,
      date: getHeader(headers, 'Date'),
      isRead: !detail.data.labelIds?.includes('UNREAD'),
      isStarred: detail.data.labelIds?.includes('STARRED') ?? false,
      labels: (detail.data.labelIds ?? []).filter(
        l => !['INBOX', 'UNREAD', 'STARRED', 'IMPORTANT'].includes(l)
      ),
      category: categoryObj,
      aiSummary: result.summary,
      priority: result.priority,
      attachments: (detail.data.payload?.parts ?? []).filter(
        p => p.filename && p.filename.length > 0
      ).length,
    }
  } catch {
    redirect('/emails')
  }

  return (
    <AppShell session={session} title={email!.subject} subtitle={email!.fromName || email!.from}>
      <EmailDetailView email={email!} />
    </AppShell>
  )
}
