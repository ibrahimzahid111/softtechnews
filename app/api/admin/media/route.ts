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
  if (!isDatabaseEnabled) return NextResponse.json({ error: 'DATABASE_URL not configured' }, { status: 503 })
  const { id } = await request.json()
  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })
  try {
    const item = await prisma.media.findUnique({ where: { id } })
    if (!item) return NextResponse.json({ error: 'Media not found' }, { status: 404 })
    const marker = '/storage/v1/object/public/images/'
    const path = item.url.split(marker)[1]
    if (path) await getSupabaseAdmin().storage.from('images').remove([path])
    await prisma.media.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Database error' }, { status: 500 })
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
