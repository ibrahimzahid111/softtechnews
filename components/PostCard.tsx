import Link from 'next/link'
import Image from 'next/image'
import { formatDate, humanizeSlug, type PostListItem } from '@/lib/posts'

interface PostCardProps {
  post: PostListItem
  /** Set on the first card above the fold so LCP is not lazy-loaded. */
  priority?: boolean
  showCategory?: boolean
  showDate?: boolean
}

export default function PostCard({ post, priority = false, showCategory = true, showDate = true }: PostCardProps) {
  const date = formatDate(post.published_at)

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[20px] border border-slate-200/70 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover focus-within:ring-2 focus-within:ring-brand-500 focus-within:ring-offset-2">
      {post.featured_image ? (
        <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
          <Image
            src={post.featured_image}
            alt=""
            fill
            priority={priority}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        </div>
      ) : (
        <div
          className="aspect-[16/10] bg-gradient-to-br from-brand-400 to-brand-700"
          aria-hidden="true"
        />
      )}

      <div className="flex flex-1 flex-col p-5">
        {showCategory && post.category !== 'uncategorized' && (
          <Link href={`/category/${post.category}`} className="eyebrow relative z-20 self-start transition-colors hover:text-brand-800">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" aria-hidden="true" />
            {humanizeSlug(post.category)}
          </Link>
        )}

        <h2 className="mt-3 text-[1.05rem] font-extrabold leading-snug text-slate-900 transition-colors line-clamp-2 group-hover:text-brand-700">
          <Link href={`/blog/${post.slug}`} className="outline-none">
            {/* Full-card click target; keeps a single link in the a11y tree. */}
            <span className="absolute inset-0 z-10" aria-hidden="true" />
            {post.title}
          </Link>
        </h2>

        <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-500 line-clamp-2">
          {post.excerpt}
        </p>

        {showDate && date && (
          <div className="mt-5 flex items-center gap-2 border-t border-gray-100 pt-4 text-xs text-gray-400">
            <svg
              className="h-3.5 w-3.5"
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
    </article>
  )
}
