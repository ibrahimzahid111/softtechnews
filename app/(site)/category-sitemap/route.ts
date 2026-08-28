import { isDatabaseEnabled, prisma } from '@/lib/prisma'
import { LOCAL_CATEGORIES } from '@/lib/local-content'
import { sitemapResponse, urlSet } from '@/lib/sitemap'

export async function GET() {
  let categories: { slug: string }[] = LOCAL_CATEGORIES
  if (isDatabaseEnabled) {
    try {
      categories = await prisma.category.findMany({ select: { slug: true }, orderBy: { name: 'asc' } })
    } catch (error) {
      console.error('Category sitemap database error:', error)
    }
  }
  const today = new Date().toISOString().slice(0, 10)
  return sitemapResponse(urlSet(categories.map((category) => ({ path: `/category/${category.slug}`, lastmod: today }))))
}
