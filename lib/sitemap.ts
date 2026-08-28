import { SITE_URL } from './site'

export function escapeXml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
}

export function sitemapResponse(xml: string) {
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600, s-maxage=3600' } })
}

export function urlSet(rows: { path: string; lastmod: string; image?: string; priority?: string }[]) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${rows.map((row) => `  <url><loc>${escapeXml(`${SITE_URL}${row.path}`)}</loc><lastmod>${row.lastmod}</lastmod><changefreq>weekly</changefreq><priority>${row.priority || '0.8'}</priority>${row.image ? `<image:image><image:loc>${escapeXml(row.image.startsWith('http') ? row.image : `${SITE_URL}${row.image}`)}</image:loc></image:image>` : ''}</url>`).join('\n')}
</urlset>`
}
