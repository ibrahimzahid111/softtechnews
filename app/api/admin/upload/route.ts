import { NextRequest, NextResponse } from 'next/server'
import { isSupabaseEnabled } from '@/lib/supabase'
import { prisma } from '@/lib/prisma'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { cookies } from 'next/headers'

export const dynamic = 'force-dynamic'

async function isAuthorized() {
  return (await cookies()).get('stn-admin-session')?.value === 'active'
}

export async function POST(request: NextRequest) {
  if (!(await isAuthorized())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!isSupabaseEnabled) {
    return NextResponse.json({ error: 'Storage is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.' }, { status: 503 })
  }
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 })

    const ext = file.name.split('.').pop() || 'webp'
    const filename = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`
    const filePath = `uploads/${filename}`

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const storage = getSupabaseAdmin()
    const { error: uploadError } = await storage.storage
      .from('images')
      .upload(filePath, buffer, {
        contentType: file.type || `image/${ext}`,
        upsert: false,
      })

    if (uploadError) {
      const { error: retryError } = await storage.storage
        .from('images')
        .upload(filePath, buffer, {
          contentType: file.type || `image/${ext}`,
          upsert: true,
        })
      if (retryError) {
        console.error('Upload failed:', retryError.message)
        return NextResponse.json({ error: `Storage upload failed: ${retryError.message}` }, { status: 500 })
      }
    }

    const { data: urlData } = storage.storage.from('images').getPublicUrl(filePath)
    const publicUrl = urlData.publicUrl

    try {
      await prisma.media.create({ data: { id: crypto.randomUUID(), url: publicUrl, alt_text: file.name } })
    } catch (dbErr) {
      console.warn('Media table insert skipped:', (dbErr as Error).message)
    }

    return NextResponse.json({ url: publicUrl, name: file.name })
  } catch (e) {
    console.error('Upload error:', e)
    return NextResponse.json({ error: (e as Error).message || 'Upload failed' }, { status: 500 })
  }
}
