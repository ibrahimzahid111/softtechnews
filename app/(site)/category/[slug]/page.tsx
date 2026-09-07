import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Pagination from '@/components/Pagination'
import SidebarSearch from '@/components/SidebarSearch'
import ExploreTopics from '@/components/ExploreTopics'
import {
  getCategoryBySlug,
  getPaginatedPosts,
  humanizeSlug,
  parsePageParam,
  POSTS_PER_PAGE,
  formatDate,
} from '@/lib/posts'

export const revalidate = 3600

interface CategoryPageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ page?: string }>
}

export async function generateMetadata({
  params,
  searchParams,
}: CategoryPageProps): Promise<Metadata> {
  const [{ slug }, { page: pageParam }] = await Promise.all([params, searchParams])
  const category = await getCategoryBySlug(slug)
  const name = category?.name ?? humanizeSlug(slug)
  const page = parsePageParam(pageParam)

  return {
    title: page === 1 ? name : `${name} — Page ${page}`,
    description: category?.description ?? `Articles in the ${name} category.`,
    alternates: {
      canonical: page === 1 ? `/category/${slug}` : `/category/${slug}?page=${page}`,
    },
    robots: page > 1 ? { index: false, follow: true } : undefined,
  }
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const [{ slug }, { page: pageParam }] = await Promise.all([params, searchParams])
  const page = parsePageParam(pageParam)

  const [{ posts, totalCount, totalPages }, category] = await Promise.all([
    getPaginatedPosts(page, slug),
    getCategoryBySlug(slug),
  ])

  // Unknown slugs must be real 404s, not empty category pages that look valid
  // to crawlers. This also prevents the route from becoming a soft-404 sink.
  if (!category || totalCount === 0) notFound()
  if (page > totalPages) notFound()

  const editorPicks = posts.slice(0, 3)
  const name = category?.name ?? humanizeSlug(slug)
  const outOfRange = page > totalPages && totalCount > 0
  const from = (page - 1) * POSTS_PER_PAGE + 1
  const to = Math.min(page * POSTS_PER_PAGE, totalCount)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-slate-50">
      {/* Header */}
      <section className="py-12 text-center">
        <h1 className="text-4xl font-black text-slate-900 sm:text-5xl">{name}</h1>
        <p className="mt-3 text-slate-500">
          {category?.description ?? `${totalCount} article${totalCount !== 1 ? 's' : ''} in this category.`}
        </p>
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
          {/* Posts Grid */}
          <div>
            {posts.length === 0 ? (
              <div className="py-24 text-center">
                <p className="text-slate-400">
                  {outOfRange ? 'That page is past the end of this category.' : 'No posts found in this category yet.'}
                </p>
              </div>
            ) : (
              <>
                <div className="grid gap-5 sm:gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {posts.map((post, index) => (
                    <article key={post.id} className="group relative flex flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                      {post.featured_image ? (
                        <div className="relative w-full overflow-hidden bg-slate-100 sm:h-[180px] h-[150px]">
                          <Image
                            src={post.featured_image}
                            alt=""
                            fill
                            priority={index === 0}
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

                {/* Pagination */}
                <div className="mt-12">
                  <Pagination currentPage={page} totalPages={totalPages} basePath={`/category/${slug}`} />
                  <p className="mt-4 text-center text-sm text-slate-400">
                    Showing {from}–{to} of {totalCount} Articles
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Sidebar — visible on lg+ only */}
          <aside className="hidden space-y-6 lg:block">
            {/* Search */}
            <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm">
              <h3 className="mb-3 text-lg font-bold text-slate-900">Search Articles</h3>
              <SidebarSearch />
            </div>

            {/* Explore Topics */}
            <ExploreTopics />

            {/* Editor's Picks */}
            <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm">
              <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900">
                <span className="text-xl">⭐</span>
                Editor&apos;s Picks
              </h3>
              <div className="space-y-4">
                {editorPicks.map((post) => (
                  <Link key={post.id} href={`/blog/${post.slug}`} className="group flex gap-3">
                    <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg bg-slate-100">
                      {post.featured_image && (
                        <Image
                          src={post.featured_image}
                          alt=""
                          fill
                          unoptimized={post.featured_image.startsWith('http')}
                          className="object-cover transition-transform duration-300 group-hover:scale-110"
                          sizes="56px"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-semibold leading-snug text-slate-900 transition-colors line-clamp-2 group-hover:text-purple-700">
                        {post.title}
                      </h4>
                      <p className="mt-1 text-xs text-slate-400">
                        {formatDate(post.published_at)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>

        {/* Mobile Editor's Picks — visible below lg only */}
        <div className="mt-8 rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm lg:hidden">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900">
            <span className="text-xl">⭐</span>
            Editor&apos;s Picks
          </h3>
          <div className="space-y-4">
            {editorPicks.map((post) => (
              <Link key={post.id} href={`/blog/${post.slug}`} className="group flex gap-3">
                <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg bg-slate-100">
                  {post.featured_image && (
                    <Image
                      src={post.featured_image}
                      alt=""
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-110"
                      sizes="56px"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-semibold leading-snug text-slate-900 transition-colors line-clamp-2 group-hover:text-purple-700">
                    {post.title}
                  </h4>
                  <p className="mt-1 text-xs text-slate-400">
                    {formatDate(post.published_at)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
