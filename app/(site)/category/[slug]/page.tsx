import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import Pagination from '@/components/Pagination'
import SidebarSearch from '@/components/SidebarSearch'
import ExploreTopics from '@/components/ExploreTopics'
import {
  getCategories,
  getCategoryBySlug,
  getPaginatedPosts,
  humanizeSlug,
  parsePageParam,
  POSTS_PER_PAGE,
  formatDate,
} from '@/lib/posts'

export const revalidate = 3600
export const dynamicParams = true

export async function generateStaticParams() {
  return []
}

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

  const [{ posts, totalCount, totalPages }, category, categories] = await Promise.all([
    getPaginatedPosts(page, slug),
    getCategoryBySlug(slug),
    getCategories(),
  ])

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

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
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
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {posts.map((post) => (
                    <article key={post.id} className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                      {post.featured_image ? (
                        <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                          <Image
                            src={post.featured_image}
                            alt=""
                            fill
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          />
                        </div>
                      ) : (
                        <div className="aspect-[16/10] bg-gradient-to-br from-purple-400 to-indigo-600" />
                      )}
                      <div className="flex flex-1 flex-col p-5">
                        <h2 className="text-lg font-bold leading-snug text-slate-900 transition-colors line-clamp-2 group-hover:text-purple-700">
                          <Link href={`/blog/${post.slug}`} className="outline-none">
                            <span className="absolute inset-0 z-10" aria-hidden="true" />
                            {post.title}
                          </Link>
                        </h2>
                        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500 line-clamp-2">
                          {post.excerpt}
                        </p>
                        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-400">
                          <div className="flex items-center gap-1.5">
                            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
                          </div>
                          <Link href={`/blog/${post.slug}`} className="font-semibold text-purple-600 transition-colors hover:text-purple-800">
                            Read →
                          </Link>
                        </div>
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

          {/* Sidebar */}
          <aside className="space-y-6">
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
      </div>
    </div>
  )
}
