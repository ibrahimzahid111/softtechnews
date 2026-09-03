import { NextResponse } from 'next/server'
import { isDatabaseEnabled, prisma } from '@/lib/prisma'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { cookies } from 'next/headers'

export const dynamic = 'force-dynamic'

async function isAuthorized() {
  return (await cookies()).get('stn-admin-session')?.value === 'active'
}

export async function GET() {
  if (!(await isAuthorized())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!isDatabaseEnabled) return NextResponse.json({ media: [] })
  try {
    return NextResponse.json({ media: await prisma.media.findMany({ orderBy: { created_at: 'desc' } }) })
  } catch (error) {
    return NextResponse.json({ media: [], error: error instanceof Error ? error.message : 'Database error' })
  }
}

export async function DELETE(request: Request) {
  if (!(await isAuthorized())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id, url } = await request.json()
  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })
  try {
    if (!isDatabaseEnabled) throw new Error('Use storage fallback')
    const item = await prisma.media.findUnique({ where: { id } })
    if (!item) return NextResponse.json({ error: 'Media not found' }, { status: 404 })
    const marker = '/storage/v1/object/public/images/'
    const path = item.url.split(marker)[1]
    if (path) await getSupabaseAdmin().storage.from('images').remove([path])
    await prisma.media.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (error) {
    try {
      const storage = getSupabaseAdmin()
      const mediaUrl = String(url || '')
      const marker = '/storage/v1/object/public/images/'
      const path = mediaUrl.split(marker)[1]
      if (path) await storage.storage.from('images').remove([path])
      const { error: restError } = await storage.from('media').delete().eq('id', id)
      if (restError) throw restError
      return NextResponse.json({ ok: true, storage: 'supabase-rest' })
    } catch (fallbackError) {
      return NextResponse.json({ error: fallbackError instanceof Error ? fallbackError.message : (error instanceof Error ? error.message : 'Database error') }, { status: 500 })
    }
  }
}

export async function PUT(request: Request) {
  if (!(await isAuthorized())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!isDatabaseEnabled) return NextResponse.json({ error: 'DATABASE_URL not configured' }, { status: 503 })
  const { id, alt_text } = await request.json()
  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })
  try {
    const media = await prisma.media.update({ where: { id }, data: { alt_text: String(alt_text || '').trim() } })
    return NextResponse.json({ media })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Database error' }, { status: 500 })
  }
}
