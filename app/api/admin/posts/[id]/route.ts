import { NextResponse } from 'next/server'
import { isDatabaseEnabled, prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'
import { getLocalPost, LOCAL_POSTS } from '@/lib/local-content'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { revalidatePath } from 'next/cache'

type RouteContext = { params: Promise<{ id: string }> }

async function isAuthorized() {
  return (await cookies()).get('stn-admin-session')?.value === 'active'
}

export async function GET(_request: Request, { params }: RouteContext) {
  if (!(await isAuthorized())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  const include = { tags: { include: { tag: true } }, images: true, seo_meta: true } as const

  if (isDatabaseEnabled) {
    try {
      let post = await prisma.post.findUnique({ where: { id }, include })
      if (!post) post = await prisma.post.findFirst({ where: { slug: id }, include })
      if (post) return NextResponse.json({ post })
    } catch {
      try {
        const { data, error } = await getSupabaseAdmin().from('posts').select('*').or(`id.eq.${id},slug.eq.${id}`).maybeSingle()
        if (!error && data) return NextResponse.json({ post: data })
      } catch {}
    }
  }

  const local = getLocalPost(id) ?? LOCAL_POSTS.find((p) => p.id === id) ?? null
  if (local) return NextResponse.json({ post: { ...local, published: true } })

  return NextResponse.json({ error: 'Not found' }, { status: 404 })
}

export async function PUT(request: Request, { params }: RouteContext) {
  if (!(await isAuthorized())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const [{ id }, body] = await Promise.all([params, request.json()])
  if (!body.title?.trim() || !body.slug?.trim() || !body.content?.trim()) return NextResponse.json({ error: 'Title, slug, and content are required.' }, { status: 400 })
  if (!isDatabaseEnabled) return NextResponse.json({ error: 'Database not configured' }, { status: 503 })
  try {
    const urlParam = id
    let existing = await prisma.post.findFirst({ where: { slug: urlParam }, select: { id: true, published: true, published_at: true } })
    if (!existing) existing = await prisma.post.findUnique({ where: { id: urlParam }, select: { id: true, published: true, published_at: true } })
    if (!existing) {
      const local = getLocalPost(id) ?? LOCAL_POSTS.find((p) => p.id === id)
      if (local) {
        const created = await prisma.post.create({ data: { id: crypto.randomUUID(), slug: local.slug, title: local.title, excerpt: local.excerpt, content: local.content, category: local.category, featured_image: local.featured_image, published: true, published_at: new Date(local.published_at) } })
        existing = { id: created.id, published: true, published_at: created.published_at }
      }
    }
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    // Keep the previous URL around so a slug edit cannot leave the old
    // cached page (and its old content) visible after saving.
    const previousSlug = urlParam
    const previousPost = await prisma.post.findUnique({ where: { id: existing.id }, select: { slug: true } })
    const oldSlug = previousPost?.slug || previousSlug
    const published = body.published ?? false
    const publishedAt = published
      ? body.published_at ? new Date(body.published_at) : existing.published_at ?? new Date()
      : null
    await prisma.$transaction(async (tx) => {
      await tx.post.update({ where: { id: existing!.id }, data: {
        title: body.title,
        slug: body.slug,
        excerpt: body.excerpt,
        content: body.content,
        category: body.category,
        featured_image: body.featured_image,
        published: body.published ?? false,
        published_at: body.published
          ? body.published_at ? new Date(body.published_at).toISOString() : new Date().toISOString()
          : null,
        updated_at: new Date(),
      } })
      await tx.postTag.deleteMany({ where: { post_id: existing!.id } })
      if (body.tagIds?.length) await tx.postTag.createMany({ data: body.tagIds.map((tag_id: string) => ({ post_id: existing!.id, tag_id })) })
      await tx.postImage.deleteMany({ where: { post_id: existing!.id } })
      if (body.coverImages?.length) await tx.postImage.createMany({ data: body.coverImages.slice(0, 2).map((image: { url: string; alt_text?: string }) => ({ id: crypto.randomUUID(), post_id: existing!.id, url: image.url, alt_text: image.alt_text || null })) })
      await tx.seoMeta.deleteMany({ where: { post_id: existing!.id } })
      await tx.seoMeta.create({ data: { id: crypto.randomUUID(), post_id: existing!.id, meta_title: body.seoTitle || null, meta_description: body.metaDescription || null, focus_keyword: body.focusKeyword || null, og_image: body.coverImages?.[0]?.url || body.featured_image || null } })
    })
    revalidatePath(`/blog/${body.slug}`)
    if (oldSlug !== body.slug) revalidatePath(`/blog/${oldSlug}`)
    revalidatePath(`/admin/preview/${body.slug}`)
    revalidatePath('/')
    return NextResponse.json({ ok: true })
  } catch (error) {
    // Prisma may be unavailable when the Supabase pooler is down. The REST
    // endpoint uses the same database but does not depend on the PostgreSQL
    // connection, so keep editing available through that path.
    try {
      const supabase = getSupabaseAdmin()
      const update = {
        title: body.title,
        slug: body.slug,
        excerpt: body.excerpt,
        content: body.content,
        category: body.category,
        featured_image: body.featured_image,
        published: body.published ?? false,
        published_at: body.published
          ? body.published_at ? new Date(body.published_at).toISOString() : new Date().toISOString()
          : null,
        updated_at: new Date().toISOString(),
      }
      const { data, error: restError } = await supabase
        .from('posts')
        .update(update)
        .or(`id.eq.${id},slug.eq.${id}`)
        .select('id')
      if (restError) throw restError
      if (!data?.length) return NextResponse.json({ error: 'Post not found' }, { status: 404 })
      revalidatePath(`/blog/${body.slug}`)
      if (id !== body.slug) revalidatePath(`/blog/${id}`)
      revalidatePath(`/admin/preview/${body.slug}`)
      revalidatePath('/')
      return NextResponse.json({ ok: true, storage: 'supabase-rest' })
    } catch (fallbackError) {
      return NextResponse.json({ error: fallbackError instanceof Error ? fallbackError.message : (error instanceof Error ? error.message : 'Database error') }, { status: 500 })
    }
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
