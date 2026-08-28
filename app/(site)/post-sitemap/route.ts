import { isDatabaseEnabled, prisma } from '@/lib/prisma'
import { LOCAL_POSTS } from '@/lib/local-content'
import { sitemapResponse, urlSet } from '@/lib/sitemap'

export const dynamic = 'force-dynamic'

export async function GET() {
  let posts: { slug: string; featured_image?: string | null; published_at?: Date | string | null; updated_at?: Date | string | null }[] = LOCAL_POSTS
  if (isDatabaseEnabled) {
    try {
      posts = await prisma.post.findMany({ where: { published: true, published_at: { lte: new Date() } }, select: { slug: true, featured_image: true, published_at: true, updated_at: true }, orderBy: { published_at: 'desc' } })
    } catch (error) {
      console.error('Post sitemap database error:', error)
    }
  }
  const today = new Date().toISOString().slice(0, 10)
  return sitemapResponse(urlSet(posts.map((post) => ({
    path: `/blog/${post.slug}`,
    lastmod: new Date(post.updated_at || post.published_at || today).toISOString().slice(0, 10),
    image: post.featured_image || undefined,
  }))))
}
