import { NextRequest, NextResponse } from 'next/server'
import { isSupabaseEnabled } from '@/lib/supabase'
import { prisma } from '@/lib/prisma'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { cookies } from 'next/headers'
import sharp from 'sharp'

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

    const filename = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_').replace(/\.[^.]+$/, '')}.webp`
    const filePath = `uploads/${filename}`

    const bytes = await file.arrayBuffer()
    // Decode and re-encode the image before storage. This catches malformed or
    // truncated uploads and avoids serving browser-incompatible PNG data.
    let buffer: Buffer
    try {
      buffer = await sharp(Buffer.from(bytes), { failOn: 'error' })
        .rotate()
        .webp({ quality: 88 })
        .toBuffer()
    } catch {
      return NextResponse.json({ error: 'The uploaded image is damaged or unsupported. Please export it again and retry.' }, { status: 400 })
    }

    const storage = getSupabaseAdmin()
    const { error: uploadError } = await storage.storage
      .from('images')
      .upload(filePath, buffer, {
        contentType: 'image/webp',
        upsert: false,
      })

    if (uploadError) {
      const { error: retryError } = await storage.storage
        .from('images')
        .upload(filePath, buffer, {
          contentType: 'image/webp',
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
