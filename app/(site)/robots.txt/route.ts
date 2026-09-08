import { NextResponse } from 'next/server'
import { SITE_URL } from '@/lib/site'

export const dynamic = 'force-dynamic'

export async function GET() {
  const body = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /login
Disallow: /api/
Disallow: /author/
Disallow: /feed/

Sitemap: ${SITE_URL}/sitemap.xml`

  return new NextResponse(body, {
    headers: { 'Content-Type': 'text/plain', 'Cache-Control': 'public, max-age=86400' },
  })
}
