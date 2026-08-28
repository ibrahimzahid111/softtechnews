import { NextResponse } from 'next/server'
import { isDatabaseEnabled, prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'

export const dynamic = 'force-dynamic'

async function isAuthorized() {
  return (await cookies()).get('stn-admin-session')?.value === 'active'
}

export async function GET() {
  if (!(await isAuthorized())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!isDatabaseEnabled) return NextResponse.json({ posts: [], error: 'DATABASE_URL not configured' })
  try {
    const posts = await prisma.post.findMany({
      select: { id: true, slug: true, title: true, excerpt: true, featured_image: true, category: true, published: true, published_at: true, created_at: true, updated_at: true },
      orderBy: { created_at: 'desc' },
    })
    return NextResponse.json({ posts })
  } catch (error) {
    return NextResponse.json({ posts: [], error: error instanceof Error ? error.message : 'Database error' })
  }
}
