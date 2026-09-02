'use client'

import { useEffect, useState } from 'react'

type Stats = { posts: number; published: number; drafts: number; categories: number; pages: number }

export default function AdminPage() {
  const [stats, setStats] = useState<Stats>({ posts: 0, published: 0, drafts: 0, categories: 0, pages: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      try {
        const statsRes = await fetch('/api/admin/stats')
        const statsData = await statsRes.json()
        if (active) {
          setStats(statsData)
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
