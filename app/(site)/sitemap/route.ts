import { NextResponse } from 'next/server'
import { LOCAL_CATEGORIES, LOCAL_POSTS } from '@/lib/local-content'

export const dynamic = 'force-dynamic'

const SITE_URL = 'https://softtechnews.com'

function escapeXml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
}

export async function GET() {
  const today = new Date().toISOString().split('T')[0]
  const urls = [
    '/', '/blog', '/about', '/contact', '/privacy-policy', '/disclaimer',
    ...LOCAL_CATEGORIES.filter((c) => c.slug !== 'cybersecurity' && c.slug !== 'programming').map((c) => `/category/${c.slug}`),
    ...LOCAL_POSTS.map((p) => `/blog/${p.slug}`),
  ]
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((path) => `  <url><loc>${escapeXml(`${SITE_URL}${path}`)}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>${path === '/' ? '1.0' : '0.8'}</priority></url>`).join('\n')}
</urlset>`
  return new NextResponse(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  })
}
