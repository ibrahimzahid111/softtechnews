'use client'

import { useEffect, useState } from 'react'

type MediaItem = { id: string; url: string; alt_text: string; created_at: string }

export default function MediaPage() {
  const [media, setMedia] = useState<MediaItem[]>([])
  const [loading, setLoading] = useState(true)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const fetchMedia = async () => {
      setLoading(true)
      try {
        const res = await fetch('/api/admin/media')
        const data = await res.json()
        if (active) setMedia(data.media || [])
      } catch { /* ignore */ }
      if (active) setLoading(false)
    }
    fetchMedia()
    return () => { active = false }
  }, [])

  async function deleteMedia(id: string) {
    if (!confirm('Delete this media file?')) return
    try {
      setError('')
      const res = await fetch('/api/admin/media', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, url: media.find((m) => m.id === id)?.url }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Delete failed')
      setMedia((items) => items.filter((m) => m.id !== id))
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Delete failed')
    }
  }

  function copyUrl(url: string, id: string) {
    navigator.clipboard.writeText(url)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="p-5 sm:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-black">Media Library</h1>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      </div>

      {loading ? (
        <p className="text-center text-slate-400 py-8">Loading...</p>
      ) : media.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-lg font-semibold text-slate-400">No media files yet</p>
          <p className="mt-2 text-sm text-slate-400">Upload images to use in your posts.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {media.map((item) => (
            <div key={item.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="aspect-video w-full bg-slate-100">
                <img src={item.url} alt={item.alt_text || ''} className="h-full w-full object-cover" />
              </div>
              <div className="p-3">
                <p className="truncate text-xs font-semibold text-slate-700">{item.alt_text || 'Untitled'}</p>
                <div className="mt-2 flex items-center gap-2">
                  <button onClick={() => copyUrl(item.url, item.id)}
                    className="rounded bg-blue-50 px-2 py-1 text-xs font-bold text-blue-600 hover:bg-blue-100">
                    {copiedId === item.id ? 'Copied!' : 'Copy URL'}
                  </button>
                  <button onClick={() => deleteMedia(item.id)}
                    className="rounded bg-red-50 px-2 py-1 text-xs font-bold text-red-600 hover:bg-red-100">
                    Delete
                  </button>
                </div>
                <p className="mt-2 truncate text-[10px] text-slate-400" title={item.url}>{item.url}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
