import { getSiteSettings } from '@/lib/settings'

export const dynamic = 'force-dynamic'

export async function GET() {
  const { adsTxt } = await getSiteSettings()
  return new Response(adsTxt, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } })
}
