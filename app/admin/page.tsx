'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

type Stats = { posts: number; published: number; drafts: number; categories: number; pages: number }
type RecentPost = { id: string; title: string; slug: string; published: boolean; created_at: string }

export default function AdminPage() {
  const [stats, setStats] = useState<Stats>({ posts: 0, published: 0, drafts: 0, categories: 0, pages: 0 })
  const [recentPosts, setRecentPosts] = useState<RecentPost[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      try {
        const [statsRes, postsRes] = await Promise.all([
          fetch('/api/admin/stats'),
          fetch('/api/admin/posts'),
        ])
        const statsData = await statsRes.json()
        const postsData = await postsRes.json()
        if (active) {
          setStats(statsData)
          setRecentPosts((postsData.posts || []).slice(0, 5))
        }
      } catch { /* ignore */ }
      if (active) setLoading(false)
    }
    load()
    return () => { active = false }
  }, [])

  if (loading) return <div className="p-8 text-center text-slate-400">Loading...</div>

  return (
    <div className="p-5 sm:p-8">
      <h1 className="text-2xl font-black mb-6">Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-8">
        <StatCard label="Total Posts" value={stats.posts} color="bg-blue-500" />
        <StatCard label="Published" value={stats.published} color="bg-emerald-500" />
        <StatCard label="Drafts" value={stats.drafts} color="bg-amber-500" />
        <StatCard label="Categories" value={stats.categories} color="bg-purple-500" />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-black">Recent Posts</h2>
          <Link href="/admin/posts" className="text-sm font-semibold text-brand-600 hover:text-brand-700">View all</Link>
        </div>
        {recentPosts.length === 0 ? (
          <p className="text-sm text-slate-400">No posts yet. <Link href="/admin/posts/new" className="text-brand-600 hover:underline">Create one</Link></p>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentPosts.map((post) => (
              <div key={post.id} className="flex items-center justify-between py-3">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold truncate">{post.title}</p>
                  <p className="text-xs text-slate-400">{post.created_at ? new Date(post.created_at).toLocaleDateString() : '—'}</p>
                </div>
                <div className="flex items-center gap-3 ml-4">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${post.published ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                    {post.published ? 'Published' : 'Draft'}
                  </span>
                  <Link href={`/admin/posts/${post.slug}/edit`} className="text-xs font-bold text-blue-600 hover:text-blue-700">Edit</Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center gap-2">
        <div className={`h-2.5 w-2.5 rounded-full ${color}`} />
        <p className="text-sm font-semibold text-slate-500">{label}</p>
      </div>
      <p className="mt-3 text-3xl font-black">{value}</p>
    </div>
  )
}
