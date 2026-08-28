import { NextRequest, NextResponse } from 'next/server'
import { isDatabaseEnabled, prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'

async function isAuthorized() {
  return (await cookies()).get('stn-admin-session')?.value === 'active'
}

export async function POST(request: NextRequest) {
  if (!(await isAuthorized())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!isDatabaseEnabled) return NextResponse.json({ error: 'DATABASE_URL not configured' }, { status: 500 })
  const body = await request.json()
  if (!body.title?.trim() || !body.slug?.trim() || !body.content?.trim()) return NextResponse.json({ error: 'Title, slug, and content are required.' }, { status: 400 })
  try {
    const published = body.published ?? false
    const postId = crypto.randomUUID()
    const post = await prisma.post.create({
      data: {
        id: postId,
        slug: body.slug,
        title: body.title,
        excerpt: body.excerpt || '',
        content: body.content || '',
        featured_image: body.featured_image || '',
        category: body.category || '',
        published,
        published_at: published ? new Date() : null,
      },
    })
    try {
      await prisma.seoMeta.create({
        data: {
          id: crypto.randomUUID(),
          post_id: postId,
          meta_title: body.seoTitle || null,
          meta_description: body.metaDescription || null,
          focus_keyword: body.focusKeyword || null,
          og_image: body.featured_image || null,
        },
      })
    } catch { /* seo_meta optional */ }
    return NextResponse.json({ post })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Database error' }, { status: 500 })
  }
}
