'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

type Post = { id: string; slug: string; title: string; excerpt: string; category: string; featured_image: string; published: boolean; published_at: string; created_at: string }

export default function PostsPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all')
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      try {
        const res = await fetch('/api/admin/posts')
        const responseText = await res.text()
        let data: { posts?: Post[]; error?: string } = {}
        try { data = JSON.parse(responseText) } catch {
          throw new Error(`Posts API returned an invalid response (${res.status}). Restart or redeploy the app.`)
        }
        if (!res.ok) throw new Error(data.error || `Unable to load posts (${res.status})`)
        if (active) setPosts(data.posts || [])
      } catch (error) {
        if (active) setLoadError(error instanceof Error ? error.message : 'Unable to load posts')
      }
      if (active) setLoading(false)
    }
    load()
    return () => { active = false }
  }, [])

  async function deletePost(id: string) {
    if (!confirm('Are you sure you want to delete this post?')) return
    try {
      await fetch(`/api/admin/posts/${id}`, { method: 'DELETE' })
      setPosts((prev) => prev.filter((p) => p.id !== id))
    } catch { /* ignore */ }
  }

  const filtered = posts.filter((p) => {
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase()) || p.category?.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'all' || (statusFilter === 'published' && p.published) || (statusFilter === 'draft' && !p.published)
    return matchesSearch && matchesStatus
  })

  const pageSize = 20
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const page = Math.min(currentPage, totalPages)
  const visiblePosts = filtered.slice((page - 1) * pageSize, page * pageSize)

  return (
    <div className="p-5 sm:p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-black">Posts</h1>
        <Link href="/admin/posts/new" className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-bold text-white hover:bg-brand-700">
          + Add New Post
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setCurrentPage(1) }}
          placeholder="Search posts..."
          className="flex-1 rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
        />
        <div className="flex gap-1 rounded-lg border border-slate-200 bg-white p-1">
          {(['all', 'published', 'draft'] as const).map((s) => (
            <button key={s} onClick={() => { setStatusFilter(s); setCurrentPage(1) }}
              className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize ${statusFilter === s ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-5 py-3">Title</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="px-5 py-8 text-center text-slate-400">Loading...</td></tr>
              ) : loadError ? (
                <tr><td colSpan={5} className="px-5 py-8 text-center text-red-500">{loadError}</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="px-5 py-8 text-center text-slate-400">No posts found</td></tr>
              ) : (
                visiblePosts.map((post) => (
                  <tr key={post.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-5 py-3 font-semibold max-w-xs truncate">{post.title}</td>
                    <td className="px-5 py-3 text-slate-500">{post.category || '—'}</td>
                    <td className="px-5 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${post.published ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                        {post.published ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-400 text-xs">
                      {post.published_at ? new Date(post.published_at).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <Link href={`/admin/posts/${post.slug}/edit`}
                          className="rounded bg-blue-50 px-3 py-1 text-xs font-bold text-blue-600 hover:bg-blue-100">
                          Edit
                        </Link>
                        <button onClick={() => deletePost(post.id)}
                          className="rounded bg-red-50 px-3 py-1 text-xs font-bold text-red-600 hover:bg-red-100">
                          Delete
                        </button>
                        <a href={`/admin/preview/${post.slug}`} target="_blank" rel="noopener noreferrer"
                          className="font-semibold text-brand-600 text-xs">
                          View
                        </a>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 py-5" aria-label="Posts pagination">
          <button disabled={page === 1} onClick={() => setCurrentPage(page - 1)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40">Previous</button>
          {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
            <button key={pageNumber} onClick={() => setCurrentPage(pageNumber)} aria-current={pageNumber === page ? 'page' : undefined} className={`rounded-lg px-3 py-2 text-sm font-semibold ${pageNumber === page ? 'bg-brand-600 text-white' : 'border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
              {pageNumber}
            </button>
          ))}
          <button disabled={page === totalPages} onClick={() => setCurrentPage(page + 1)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40">Next</button>
        </div>
      )}


    </div>
  )
}
