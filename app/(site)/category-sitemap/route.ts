import { isDatabaseEnabled, prisma } from '@/lib/prisma'
import { LOCAL_CATEGORIES } from '@/lib/local-content'
import { sitemapResponse, urlSet } from '@/lib/sitemap'

export async function GET() {
  let categories: { slug: string }[] = LOCAL_CATEGORIES
  if (isDatabaseEnabled) {
    try {
      const [rows, publishedPostCategories] = await Promise.all([
        prisma.category.findMany({
          where: { slug: { notIn: ['cybersecurity', 'programming'] } },
          select: { slug: true },
          orderBy: { name: 'asc' },
        }),
        prisma.post.findMany({
          where: { published: true, published_at: { lte: new Date() } },
          select: { category: true },
          distinct: ['category'],
        }),
      ])
      const populated = new Set(publishedPostCategories.map((post) => post.category))
      categories = rows.filter((category) => populated.has(category.slug))
    } catch (error) {
      console.error('Category sitemap database error:', error)
    }
  }
  const today = new Date().toISOString().slice(0, 10)
  return sitemapResponse(urlSet(categories.filter((category) => category.slug !== 'cybersecurity' && category.slug !== 'programming').map((category) => ({ path: `/category/${category.slug}`, lastmod: today }))))
}
