import { auth } from '@/auth'
import { NextRequest, NextResponse } from 'next/server'
import { getGmailClient, parseFrom, decodeBody, getHeader } from '@/lib/gmail'
import { categorizeEmail } from '@/lib/claude'
import { getCategoryById } from '@/lib/categories'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.accessToken) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const gmail = getGmailClient(session.accessToken)

  const detail = await gmail.users.messages.get({
    userId: 'me',
    id,
    format: 'full',
  })

  const headers = detail.data.payload?.headers ?? []
  const from = getHeader(headers, 'From')
  const subject = getHeader(headers, 'Subject') || '(kein Betreff)'
  const date = getHeader(headers, 'Date')
  const { name: fromName, email: fromEmail } = parseFrom(from)
  const snippet = detail.data.snippet ?? ''
  const isRead = !detail.data.labelIds?.includes('UNREAD')
  const isStarred = detail.data.labelIds?.includes('STARRED') ?? false

  const body = detail.data.payload ? decodeBody(detail.data.payload as Parameters<typeof decodeBody>[0]) : ''

  const result = await categorizeEmail(fromEmail, subject, snippet)
  const categoryObj = getCategoryById(result.categoryId)

  return NextResponse.json({
    id,
    threadId: detail.data.threadId ?? '',
    from: fromEmail,
    fromName,
    to: getHeader(headers, 'To'),
    subject,
    snippet,
    body,
    date,
    isRead,
    isStarred,
    labels: (detail.data.labelIds ?? []).filter(
      l => !['INBOX', 'UNREAD', 'STARRED', 'IMPORTANT'].includes(l)
    ),
    category: categoryObj,
    aiSummary: result.summary,
    priority: result.priority,
    attachments: (detail.data.payload?.parts ?? []).filter(
      p => p.filename && p.filename.length > 0
    ).length,
  })
}

// PATCH: archive or star
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.accessToken) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const body = await req.json() as { action: 'archive' | 'star' | 'unstar' | 'markRead' }
  const gmail = getGmailClient(session.accessToken)

  const addLabels: string[] = []
  const removeLabels: string[] = []

  if (body.action === 'archive') removeLabels.push('INBOX')
  if (body.action === 'star') addLabels.push('STARRED')
  if (body.action === 'unstar') removeLabels.push('STARRED')
  if (body.action === 'markRead') removeLabels.push('UNREAD')

  await gmail.users.messages.modify({
    userId: 'me',
    id,
    requestBody: { addLabelIds: addLabels, removeLabelIds: removeLabels },
  })

  return NextResponse.json({ success: true })
}
