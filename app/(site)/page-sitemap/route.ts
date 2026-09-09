import { sitemapResponse, urlSet } from '@/lib/sitemap'

export async function GET() {
  const today = new Date().toISOString().slice(0, 10)
  return sitemapResponse(urlSet([
    { path: '/', lastmod: today, priority: '1.0' },
    { path: '/blog', lastmod: today, priority: '0.9' },
    { path: '/about-us', lastmod: today },
    { path: '/contact-us', lastmod: today },
    { path: '/privacy-policy', lastmod: today },
    { path: '/disclaimer', lastmod: today },
  ]))
}
