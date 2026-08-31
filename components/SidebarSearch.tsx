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
      <div className="relative">
        <svg
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
        </svg>
        <input
          id="sidebar-search"
          name="q"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          required
          placeholder="Search tutorials, tools, news..."
          className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-9 pr-10 text-sm outline-none transition-colors focus:border-purple-400 focus:bg-white"
        />
        <button
          type="submit"
          className="absolute right-1 top-1/2 -translate-y-1/2 rounded-full bg-purple-600 p-1.5 text-white transition-colors hover:bg-purple-700"
          aria-label="Search"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
        </button>
      </div>
    </form>
  )
}
