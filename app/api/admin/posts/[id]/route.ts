import { NextResponse } from 'next/server'
import { isDatabaseEnabled, prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'

type RouteContext = { params: Promise<{ id: string }> }

async function isAuthorized() {
  return (await cookies()).get('stn-admin-session')?.value === 'active'
}

export async function GET(_request: Request, { params }: RouteContext) {
  if (!(await isAuthorized())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!isDatabaseEnabled) return NextResponse.json({ error: 'Database not configured' }, { status: 503 })
  const { id } = await params
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)
  const post = await prisma.post.findFirst({ where: isUuid ? { id } : { slug: id }, include: { tags: { include: { tag: true } }, images: true, seo_meta: true } })
  return post ? NextResponse.json({ post }) : NextResponse.json({ error: 'Not found' }, { status: 404 })
}

export async function PUT(request: Request, { params }: RouteContext) {
  if (!(await isAuthorized())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const [{ id }, body] = await Promise.all([params, request.json()])
  if (!body.title?.trim() || !body.slug?.trim() || !body.content?.trim()) return NextResponse.json({ error: 'Title, slug, and content are required.' }, { status: 400 })
  try {
    const current = await prisma.post.findUnique({ where: { id }, select: { published: true, published_at: true } })
    if (!current) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    const published = body.published ?? false
    const publishedAt = published
      ? body.published_at ? new Date(body.published_at) : current.published_at ?? new Date()
      : null
    await prisma.$transaction(async (tx) => {
      await tx.post.update({ where: { id }, data: {
        title: body.title,
        slug: body.slug,
        excerpt: body.excerpt,
        content: body.content,
        category: body.category,
        featured_image: body.featured_image,
        published,
        published_at: publishedAt,
        updated_at: new Date(),
      } })
      await tx.postTag.deleteMany({ where: { post_id: id } })
      if (body.tagIds?.length) await tx.postTag.createMany({ data: body.tagIds.map((tag_id: string) => ({ post_id: id, tag_id })) })
      await tx.postImage.deleteMany({ where: { post_id: id } })
      if (body.coverImages?.length) await tx.postImage.createMany({ data: body.coverImages.slice(0, 2).map((image: { url: string; alt_text?: string }) => ({ id: crypto.randomUUID(), post_id: id, url: image.url, alt_text: image.alt_text || null })) })
      await tx.seoMeta.deleteMany({ where: { post_id: id } })
      await tx.seoMeta.create({ data: { id: crypto.randomUUID(), post_id: id, meta_title: body.seoTitle || null, meta_description: body.metaDescription || null, focus_keyword: body.focusKeyword || null, og_image: body.coverImages?.[0]?.url || body.featured_image || null } })
    })
    return NextResponse.json({ ok: true })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Database error' }, { status: 500 })
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  if (!(await isAuthorized())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  try {
    await prisma.post.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Database error' }, { status: 500 })
  }
}
