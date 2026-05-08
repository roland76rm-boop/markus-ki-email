import { auth } from '@/auth'
import { NextResponse } from 'next/server'
import { getAllCategories } from '@/lib/claude'

export async function GET() {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  return NextResponse.json({ categories: getAllCategories() })
}
