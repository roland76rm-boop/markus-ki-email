import { auth } from '@/auth'
import { NextResponse } from 'next/server'

export async function POST() {
  const session = await auth()
  if (!session?.accessToken) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  // Trigger a fresh fetch by responding with a redirect hint
  return NextResponse.json({ trigger: 'refresh' })
}
