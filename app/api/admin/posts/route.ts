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
  const localPosts = () => [...LOCAL_POSTS]
    .sort((a, b) => new Date(b.published_at || b.created_at).getTime() - new Date(a.published_at || a.created_at).getTime())
    .map((p) => ({ id: p.id, slug: p.slug, title: p.title, excerpt: p.excerpt, featured_image: p.featured_image, category: p.category, published: true, published_at: p.published_at, created_at: p.created_at, updated_at: p.updated_at }))

  if (!isDatabaseEnabled) {
    return NextResponse.json({ posts: localPosts() })
  }
  try {
    const posts = await prisma.post.findMany({
      select: { id: true, slug: true, title: true, excerpt: true, featured_image: true, category: true, published: true, published_at: true, created_at: true, updated_at: true },
      orderBy: { published_at: 'desc' },
    })
    // Keep the editor usable when the database is configured but has not been
    // seeded yet. This matches the fallback used by the public post pages.
    return NextResponse.json({ posts: posts.length > 0 ? posts : localPosts() })
  } catch (error) {
    console.error('Admin posts database error:', error)
    return NextResponse.json({ posts: localPosts() })
  }
}
