'use client'

import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function SidebarSearch() {
  const [query, setQuery] = useState('')
  const router = useRouter()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const normalizedQuery = query.trim()
    if (!normalizedQuery) return

    router.push(`/search?q=${encodeURIComponent(normalizedQuery)}`)
  }

  return (
    <form action="/search" method="get" onSubmit={handleSubmit} role="search">
      <label htmlFor="sidebar-search" className="sr-only">
        Search articles
      </label>
      <input
        id="sidebar-search"
        name="q"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        required
        placeholder="Search tutorials, tools, news..."
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-purple-400 focus:bg-white"
      />
    </form>
  )
}
