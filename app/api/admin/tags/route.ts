import { NextResponse } from 'next/server'
import { isDatabaseEnabled, prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'

export const dynamic = 'force-dynamic'

async function isAuthorized() {
  return (await cookies()).get('stn-admin-session')?.value === 'active'
}

export async function GET() {
  if (!(await isAuthorized())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!isDatabaseEnabled) return NextResponse.json({ tags: [] })
  try {
    return NextResponse.json({ tags: await prisma.tag.findMany({ orderBy: { name: 'asc' } }) })
  } catch (error) {
    return NextResponse.json({ tags: [], error: error instanceof Error ? error.message : 'Database error' }, { status: 500 })
  }
}
