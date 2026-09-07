import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import Pagination from '@/components/Pagination'
import SidebarSearch from '@/components/SidebarSearch'
import ExploreTopics from '@/components/ExploreTopics'
import { searchPosts, parsePageParam, formatDate } from '@/lib/posts'

export const revalidate = 3600

interface SearchPageProps {
  searchParams: Promise<{ q?: string; page?: string }>
}

export async function generateMetadata({ searchParams }: SearchPageProps): Promise<Metadata> {
  const { q } = await searchParams
  return {
    title: q ? `Search: ${q}` : 'Search',
    description: `Search results for "${q}" on Softtechnews.`,
    robots: { index: false, follow: true },
  }
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q: query, page: pageParam } = await searchParams
  const page = parsePageParam(pageParam)
  const term = query?.trim() ?? ''

  const { posts, totalCount, totalPages } = term
    ? await searchPosts(term, page)
    : { posts: [], totalCount: 0, totalPages: 0 }

  const from = totalCount > 0 ? (page - 1) * 9 + 1 : 0
  const to = Math.min(page * 9, totalCount)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-slate-50">
      {/* Header */}
      <section className="py-12 text-center">
        <h1 className="text-4xl font-black text-slate-900 sm:text-5xl">Search</h1>
        {term && (
          <p className="mt-3 text-slate-500">
            {totalCount} result{totalCount !== 1 ? 's' : ''} for &ldquo;{term}&rdquo;
          </p>
        )}
        <div className="mx-auto mt-4 h-1 w-16 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500" />
      </section>

      {/* Mobile Search + Topics — visible below lg only */}
      <div className="mx-auto max-w-7xl px-5 pb-6 sm:px-6 lg:hidden">
        <div className="space-y-3">
          <SidebarSearch />
          <ExploreTopics />
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-5 pb-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
          {/* Results */}
          <div>
            {!term ? (
              <div className="py-24 text-center">
                <p className="text-slate-400">Type a search query above to find articles.</p>
              </div>
            ) : posts.length === 0 ? (
              <div className="py-24 text-center">
                <p className="text-slate-400">
                  No results found for &ldquo;{term}&rdquo;. Try a different search term.
                </p>
              </div>
            ) : (
              <>
                <div className="grid gap-5 sm:gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {posts.map((post) => (
                    <article key={post.id} className="group relative flex flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                      {post.featured_image ? (
                        <div className="relative w-full overflow-hidden bg-slate-100 sm:h-[180px] h-[150px]">
                          <Image
                            src={post.featured_image}
                            alt=""
                            fill
                            unoptimized={post.featured_image.startsWith('http')}
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          />
                        </div>
                      ) : (
                        <div className="w-full bg-gradient-to-br from-purple-400 to-indigo-600 sm:h-[180px] h-[150px]" />
                      )}
                      <div className="flex flex-1 flex-col px-4 py-3 sm:p-4">
                        <div className="mb-1.5 sm:mb-2 flex items-center justify-between">
                          {post.category !== 'uncategorized' ? (
                            <span className="rounded-full bg-purple-50 px-2 py-0.5 sm:px-2.5 sm:py-0.5 text-[9px] sm:text-[10px] font-semibold uppercase tracking-wide text-purple-700">
                              {post.category.replace(/-/g, ' ')}
                            </span>
                          ) : (
                            <span />
                          )}
                          <div className="flex items-center gap-1 text-[10px] sm:text-[11px] text-slate-400">
                            <svg className="h-2.5 w-2.5 sm:h-3 sm:w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
                          </div>
                        </div>
                        <h2 className="text-[13px] sm:text-sm font-bold leading-snug text-slate-900 transition-colors line-clamp-2 group-hover:text-purple-700">
                          <Link href={`/blog/${post.slug}`} className="outline-none">
                            <span className="absolute inset-0 z-10" aria-hidden="true" />
                            {post.title}
                          </Link>
                        </h2>
                        <p className="mt-1 sm:mt-1.5 flex-1 text-[11px] sm:text-xs leading-relaxed text-slate-500 line-clamp-2">
                          {post.excerpt}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="mt-12">
                    <Pagination currentPage={page} totalPages={totalPages} basePath="/search" query={term ? { q: term } : undefined} />
                    <p className="mt-4 text-center text-sm text-slate-400">
                      Showing {from}–{to} of {totalCount} Results
                    </p>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Sidebar — visible on lg+ only */}
          <aside className="hidden space-y-6 lg:block">
            <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm">
              <h3 className="mb-3 text-lg font-bold text-slate-900">Search Articles</h3>
              <SidebarSearch />
            </div>
            <ExploreTopics />
          </aside>
        </div>
      </div>
    </div>
  )
}
