import { NextResponse } from 'next/server'
import { isDatabaseEnabled, prisma } from '@/lib/prisma'
import { COMPARISON_SLUGS } from '@/lib/posts'
import { cookies } from 'next/headers'

export const dynamic = 'force-dynamic'

const slugify = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

async function isAuthorized() {
  return (await cookies()).get('stn-admin-session')?.value === 'active'
}

export async function GET() {
  if (!(await isAuthorized())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!isDatabaseEnabled) return NextResponse.json({ categories: [] })
  try {
    const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } })
    const slugList = [...COMPARISON_SLUGS]
    const rows = await prisma.$queryRaw<{ category: string; cnt: bigint }[]>`
      SELECT category, COUNT(*)::int as cnt FROM posts
      WHERE slug != ALL(${slugList}::text[])
      GROUP BY category
    `
    const counts = new Map(rows.map((r) => [r.category, Number(r.cnt)]))
    const comparisonCount = await prisma.post.count({ where: { slug: { in: slugList } } })
    if (comparisonCount > 0) counts.set('comparisons', comparisonCount)
    return NextResponse.json({ categories: categories.map((category) => ({ ...category, count: counts.get(category.slug) || 0 })) })
  } catch (error) {
    return NextResponse.json({ categories: [], error: error instanceof Error ? error.message : 'Database error' })
  }
}

export async function POST(request: Request) {
  if (!(await isAuthorized())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!isDatabaseEnabled) return NextResponse.json({ error: 'DATABASE_URL not configured' }, { status: 503 })
  const body = await request.json()
  const name = body.name?.trim()
  if (!name) return NextResponse.json({ error: 'Name required' }, { status: 400 })
  try {
    const category = await prisma.category.create({ 
      data: { 
        id: crypto.randomUUID(),
        name, 
        slug: slugify(name) 
      } 
    })
    return NextResponse.json({ ok: true, category: { ...category, count: 0 } })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Database error' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  if (!(await isAuthorized())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!isDatabaseEnabled) return NextResponse.json({ error: 'DATABASE_URL not configured' }, { status: 503 })
  const { id, name } = await request.json()
  if (!id || !name?.trim()) return NextResponse.json({ error: 'ID and name required' }, { status: 400 })
  try {
    const current = await prisma.category.findUnique({ where: { id } })
    if (!current) return NextResponse.json({ error: 'Category not found' }, { status: 404 })
    const nextSlug = slugify(name.trim())
    await prisma.$transaction([
      prisma.category.update({ where: { id }, data: { name: name.trim(), slug: nextSlug } }),
      prisma.post.updateMany({ where: { category: current.slug }, data: { category: nextSlug } }),
    ])
    return NextResponse.json({ ok: true })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Database error' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  if (!(await isAuthorized())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!isDatabaseEnabled) return NextResponse.json({ error: 'DATABASE_URL not configured' }, { status: 503 })
  const { id } = await request.json()
  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })
  try {
    const category = await prisma.category.findUnique({ where: { id } })
    if (!category) return NextResponse.json({ error: 'Category not found' }, { status: 404 })
    if (category.slug === 'comparisons') {
      return NextResponse.json({ error: 'The Comparisons category is managed by the system. Remove individual comparison posts instead.' }, { status: 409 })
    }
    const allPosts = await prisma.post.findMany({ select: { slug: true, category: true } })
    const postCount = allPosts.filter((p) => (COMPARISON_SLUGS.has(p.slug) ? 'comparisons' : p.category) === category.slug).length
    if (postCount > 0) return NextResponse.json({ error: `Move or delete the ${postCount} posts in this category first.` }, { status: 409 })
    await prisma.category.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Database error' }, { status: 500 })
  }
}
