import { NextResponse } from 'next/server'
import { isDatabaseEnabled, prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'
import { LOCAL_POSTS } from '@/lib/local-content'

export const dynamic = 'force-dynamic'

async function isAuthorized() {
  return (await cookies()).get('stn-admin-session')?.value === 'active'
}

export async function GET() {
  if (!(await isAuthorized())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!isDatabaseEnabled) return NextResponse.json({ posts: LOCAL_POSTS.length, categories: 5, pages: 3, published: LOCAL_POSTS.length, drafts: 0 })
  const [posts, published, categories] = await Promise.all([
    prisma.post.count(),
    prisma.post.count({ where: { published: true } }),
    prisma.category.count(),
  ])
  return NextResponse.json({ posts, published, drafts: posts - published, categories, pages: 3 })
}
