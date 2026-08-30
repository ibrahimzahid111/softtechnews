'use client'

import { useEffect, useMemo, useRef, useState, useDeferredValue } from 'react'
import Link from 'next/link'
import { LOCAL_POSTS } from '@/lib/local-content'

export default function SearchPanel() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (event: MouseEvent) => {
      if (!panelRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  const deferredQuery = useDeferredValue(query)
  const cleanedQuery = deferredQuery.trim().toLowerCase()
  const matches = useMemo(
    () =>
      cleanedQuery
        ? LOCAL_POSTS.filter(
            (post) =>
              post.title.toLowerCase().includes(cleanedQuery) ||
              post.excerpt.toLowerCase().includes(cleanedQuery)
          ).slice(0, 8)
        : [],
    [cleanedQuery]
  )

  return (
    <div ref={panelRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-soft transition-colors hover:border-brand-200 hover:text-brand-600"
        aria-label={open ? 'Close search' : 'Search articles'}
        aria-expanded={open}
      >
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.2-5.2m0 0A7.5 7.5 0 105.2 5.2a7.5 7.5 0 0010.6 10.6z" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
          <form action="/search" method="get">
            <label htmlFor="header-search" className="sr-only">Search topics</label>
            <input
              id="header-search"
              name="q"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search topics..."
              autoFocus
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-brand-400 focus:bg-white"
            />
          </form>
          {cleanedQuery && <div className="mt-2 space-y-1">
            {matches.map((post) => (
              <Link key={post.id} href={`/blog/${post.slug}`} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-700">
                {post.title}
              </Link>
            ))}
            {matches.length === 0 && <p className="px-3 py-4 text-sm text-slate-400">No matching article.</p>}
            {matches.length > 0 && (
              <Link href={`/search?q=${encodeURIComponent(query)}`} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2.5 text-center text-sm font-semibold text-brand-600 hover:bg-brand-50">
                View all results &rarr;
              </Link>
            )}
          </div>}
        </div>
      )}
    </div>
  )
}
