import { google } from 'googleapis'

export function getGmailClient(accessToken: string) {
  const auth = new google.auth.OAuth2()
  auth.setCredentials({ access_token: accessToken })
  return google.gmail({ version: 'v1', auth })
}

export function parseFrom(from: string): { email: string; name: string } {
  const match = from.match(/^(.+?)\s*<(.+?)>$/)
  if (match) return { name: match[1].trim().replace(/^"|"$/g, ''), email: match[2].trim() }
  return { name: from, email: from }
}

export function decodeBody(part: {
  mimeType?: string
  body?: { data?: string }
  parts?: typeof part[]
}): string {
  if (part.body?.data) {
    return Buffer.from(part.body.data, 'base64').toString('utf-8')
  }
  if (part.parts) {
    for (const p of part.parts) {
      if (p.mimeType === 'text/plain') {
        const decoded = decodeBody(p)
        if (decoded) return decoded
      }
    }
    for (const p of part.parts) {
      const decoded = decodeBody(p)
      if (decoded) return decoded
    }
  }
  return ''
}

export function getHeader(
  headers: { name?: string | null; value?: string | null }[],
  name: string,
): string {
  return headers.find(h => h.name?.toLowerCase() === name.toLowerCase())?.value ?? ''
}
