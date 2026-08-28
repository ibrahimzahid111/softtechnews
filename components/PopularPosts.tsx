import Link from 'next/link'
import Image from 'next/image'
import { formatDate, type PostListItem } from '@/lib/posts'

interface PopularPostsProps {
  posts: PostListItem[]
}

export default function PopularPosts({ posts }: PopularPostsProps) {
  if (posts.length === 0) return null

  return (
    <section
      className="rounded-[20px] border border-gray-200/70 bg-white p-5 shadow-card"
      aria-labelledby="popular-heading"
    >
      <h2
        id="popular-heading"
        className="flex items-center gap-2 text-base font-bold text-gray-900"
      >
        <svg
          className="h-4 w-4 text-brand-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.75}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z"
          />
        </svg>
        Most Popular
      </h2>

      <ul className="mt-5 divide-y divide-gray-100">
        {posts.map((post) => {
          const date = formatDate(post.published_at)
          return (
            <li key={post.id} className="group py-3 first:pt-0 last:pb-0">
              <Link href={`/blog/${post.slug}`} className="flex items-start gap-3.5">
                {post.featured_image ? (
                  <span className="relative h-14 w-16 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                    <Image
                      src={post.featured_image}
                      alt=""
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                      sizes="64px"
                    />
                  </span>
                ) : (
                  <span
                    className="h-14 w-16 shrink-0 rounded-xl bg-gradient-to-br from-brand-400 to-brand-700"
                    aria-hidden="true"
                  />
                )}

                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold leading-snug text-gray-900 line-clamp-2 transition-colors group-hover:text-brand-700">
                    {post.title}
                  </span>
                  {date && (
                    <span className="mt-1.5 flex items-center gap-1 text-xs text-gray-400">
                      <svg
                        className="h-3 w-3"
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
                    </span>
                  )}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
