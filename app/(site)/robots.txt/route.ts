import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  const body = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /login
Disallow: /api/
Disallow: /author/
Disallow: /feed/

Sitemap: https://softtechnews.com/sitemap.xml`

  return new NextResponse(body, {
    headers: { 'Content-Type': 'text/plain', 'Cache-Control': 'public, max-age=86400' },
  })
}
