import Link from 'next/link'
import Image from 'next/image'
import { formatDate, humanizeSlug, type PostListItem } from '@/lib/posts'

interface PostCardProps {
  post: PostListItem
  priority?: boolean
  showCategory?: boolean
  showDate?: boolean
}

export default function PostCard({ post, priority = false, showCategory = true, showDate = true }: PostCardProps) {
  const date = formatDate(post.published_at)

  return (
    <article className="group relative flex w-full flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md focus-within:ring-2 focus-within:ring-brand-500 focus-within:ring-offset-2">
      {post.featured_image ? (
        <div className="relative w-full overflow-hidden bg-slate-100 sm:h-[180px] h-[150px]">
          <Image
            src={post.featured_image}
            alt=""
            fill
            priority={priority}
            unoptimized={post.featured_image.startsWith('http')}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        </div>
      ) : (
        <div
          className="w-full bg-gradient-to-br from-brand-400 to-brand-700 sm:h-[180px] h-[150px]"
          aria-hidden="true"
        />
      )}

      <div className="flex flex-1 flex-col px-4 py-3 sm:p-4">
        <div className="mb-1.5 sm:mb-2 flex items-center justify-between">
          {showCategory && post.category !== 'uncategorized' ? (
            <Link href={`/category/${post.category}`} className="rounded-full bg-brand-50 px-2 py-0.5 sm:px-2.5 sm:py-0.5 text-[9px] sm:text-[10px] font-semibold uppercase tracking-wide text-brand-700 transition-colors hover:bg-brand-100">
              {humanizeSlug(post.category)}
            </Link>
          ) : (
            <span />
          )}
          {showDate && date && (
            <div className="flex items-center gap-1 text-[10px] text-slate-600 sm:text-[11px]">
              <svg
                className="h-2.5 w-2.5 sm:h-3 sm:w-3"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.75}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <time dateTime={post.published_at}>{date}</time>
            </div>
          )}
        </div>

        <h2 className="text-[13px] sm:text-sm font-bold leading-snug text-slate-900 transition-colors line-clamp-2 group-hover:text-brand-700">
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
  )
}
