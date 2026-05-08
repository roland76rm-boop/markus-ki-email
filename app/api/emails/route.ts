import { auth } from '@/auth'
import { NextRequest, NextResponse } from 'next/server'
import { getGmailClient, parseFrom, getHeader } from '@/lib/gmail'
import { categorizeEmail } from '@/lib/claude'
import { getCategoryById } from '@/lib/categories'
import { Email } from '@/types'

// Simple in-memory cache per user (resets on cold start)
const emailCache: Map<string, { emails: Email[]; fetchedAt: number }> = new Map()
const CACHE_TTL = 5 * 60 * 1000 // 5 min

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.accessToken) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const category = searchParams.get('category')
  const query = searchParams.get('q') ?? ''
  const maxResults = parseInt(searchParams.get('limit') ?? '50')
  const refresh = searchParams.get('refresh') === '1'

  const userId = session.user?.email ?? 'unknown'
  const cacheKey = `${userId}:${maxResults}`

  // Return cached if fresh
  if (!refresh) {
    const cached = emailCache.get(cacheKey)
    if (cached && Date.now() - cached.fetchedAt < CACHE_TTL) {
      let emails = cached.emails
      if (category) emails = emails.filter(e => e.category.id === category)
      if (query) emails = emails.filter(e =>
        e.subject.toLowerCase().includes(query.toLowerCase()) ||
        e.from.toLowerCase().includes(query.toLowerCase()) ||
        e.snippet.toLowerCase().includes(query.toLowerCase())
      )
      return NextResponse.json({ emails, fromCache: true })
    }
  }

  try {
    const gmail = getGmailClient(session.accessToken)

    const listRes = await gmail.users.messages.list({
      userId: 'me',
      maxResults,
      q: 'in:inbox',
    })

    const messageIds = listRes.data.messages ?? []

    const emails: Email[] = await Promise.all(
      messageIds.map(async msg => {
        const detail = await gmail.users.messages.get({
          userId: 'me',
          id: msg.id!,
          format: 'metadata',
          metadataHeaders: ['From', 'To', 'Subject', 'Date'],
        })

        const headers = detail.data.payload?.headers ?? []
        const from = getHeader(headers, 'From')
        const subject = getHeader(headers, 'Subject') || '(kein Betreff)'
        const date = getHeader(headers, 'Date')
        const { name: fromName, email: fromEmail } = parseFrom(from)
        const snippet = detail.data.snippet ?? ''
        const isRead = !detail.data.labelIds?.includes('UNREAD')
        const isStarred = detail.data.labelIds?.includes('STARRED') ?? false
        const labels = (detail.data.labelIds ?? []).filter(
          l => !['INBOX', 'UNREAD', 'STARRED', 'IMPORTANT'].includes(l)
        )

        // Categorize with Claude
        const result = await categorizeEmail(fromEmail, subject, snippet)
        const categoryObj = result.newCategory ?? getCategoryById(result.categoryId)

        return {
          id: msg.id!,
          threadId: detail.data.threadId ?? '',
          from: fromEmail,
          fromName,
          to: getHeader(headers, 'To'),
          subject,
          snippet,
          date,
          isRead,
          isStarred,
          labels,
          category: { ...categoryObj, ...result.newCategory },
          aiSummary: result.summary,
          priority: result.priority,
          attachments: (detail.data.payload?.parts ?? []).filter(
            p => p.filename && p.filename.length > 0
          ).length,
        } satisfies Email
      })
    )

    emailCache.set(cacheKey, { emails, fetchedAt: Date.now() })

    let filtered = emails
    if (category) filtered = filtered.filter(e => e.category.id === category)
    if (query) filtered = filtered.filter(e =>
      e.subject.toLowerCase().includes(query.toLowerCase()) ||
      e.from.toLowerCase().includes(query.toLowerCase()) ||
      e.snippet.toLowerCase().includes(query.toLowerCase())
    )

    return NextResponse.json({ emails: filtered, fromCache: false })
  } catch (err) {
    console.error('Gmail fetch error:', err)
    return NextResponse.json({ error: 'Gmail API error' }, { status: 500 })
  }
}
