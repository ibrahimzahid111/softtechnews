import { SITE_URL } from '@/lib/site'
import { escapeXml, sitemapResponse } from '@/lib/sitemap'

export const dynamic = 'force-dynamic'

export async function GET() {
  const today = new Date().toISOString().slice(0, 10)
  const paths = ['/post-sitemap.xml', '/page-sitemap.xml', '/category-sitemap.xml']
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `  <sitemap><loc>${escapeXml(`${SITE_URL}${path}`)}</loc><lastmod>${today}</lastmod></sitemap>`).join('\n')}
</sitemapindex>`
  return sitemapResponse(xml)
}
