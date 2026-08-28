import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'

export const dynamic = 'force-dynamic'

async function isAuthorized() {
  return (await cookies()).get('stn-admin-session')?.value === 'active'
}

export async function POST() {
  if (!(await isAuthorized())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const [posts, existingMedia] = await Promise.all([
      prisma.post.findMany({ where: { featured_image: { not: null } }, select: { featured_image: true } }),
      prisma.media.findMany({ select: { url: true } }),
    ])
    const existingUrls = new Set(existingMedia.map((item) => item.url))
    const urls = posts.map((post) => post.featured_image).filter((url): url is string => Boolean(url) && !existingUrls.has(url as string))
    if (!urls.length) return NextResponse.json({ message: 'All featured images already exist in media', inserted: 0 })
    await prisma.media.createMany({ data: urls.map((url) => ({ id: crypto.randomUUID(), url, alt_text: '' })), skipDuplicates: true })
    return NextResponse.json({ message: `Backfilled ${urls.length} images`, inserted: urls.length })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Database error' }, { status: 500 })
  }
}
