import type { Metadata } from 'next'
import PostCard from '@/components/PostCard'
import Pagination from '@/components/Pagination'
import { parsePageParam, searchPosts } from '@/lib/posts'

export const metadata: Metadata = {
  title: 'Search',
  description: 'Search Soft Tech News articles.',
  robots: { index: false, follow: true },
}

interface SearchPageProps {
  searchParams: Promise<{ q?: string; page?: string }>
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q, page: pageParam } = await searchParams
  const query = (q || '').trim().slice(0, 100)
  const page = parsePageParam(pageParam)
  const results = query
    ? await searchPosts(query, page)
    : { posts: [], totalCount: 0, totalPages: 1 }

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-12 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-black text-slate-950 sm:text-4xl">Search articles</h1>
        <form action="/search" className="mt-7 flex gap-2">
          <label htmlFor="site-search" className="sr-only">Search articles</label>
          <input
            id="site-search"
            name="q"
            type="search"
            defaultValue={query}
            placeholder="Search AI, software, security..."
            className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-soft focus:border-brand-400 focus:outline-none"
          />
          <button className="rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white hover:bg-brand-700">
            Search
          </button>
        </form>
      </div>

      {query && (
        <section className="mt-12">
          <p className="mb-6 text-sm text-slate-500">
            {results.totalCount} result{results.totalCount === 1 ? '' : 's'} for &ldquo;{query}&rdquo;
          </p>
          {results.posts.length ? (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {results.posts.map((post) => <PostCard key={post.id} post={post} />)}
              </div>
              <Pagination currentPage={page} totalPages={results.totalPages} basePath="/search" query={{ q: query }} />
            </>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center text-slate-500">
              No matching articles found.
            </div>
          )}
        </section>
      )}
    </div>
  )
}
