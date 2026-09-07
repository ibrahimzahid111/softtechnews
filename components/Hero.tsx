import Image from 'next/image'
import Link from 'next/link'
import { type PostListItem } from '@/lib/posts'

interface HeroProps {
  post: PostListItem
  readingMinutes?: number
}

export default function Hero({ post, readingMinutes }: HeroProps) {
  return (
    <section className="relative mt-11 overflow-hidden rounded-[28px] border border-white bg-gradient-to-br from-blue-50/90 via-white to-violet-100/60 shadow-hero">
      <div className="relative grid items-center gap-9 px-6 py-10 sm:px-10 sm:py-12 lg:grid-cols-[1.05fr_.95fr] lg:gap-14 lg:px-14">
        {/* On mobile the image sits above the text; on lg+ the text returns to the left. */}
        <div className="order-2 lg:order-none">
          <h1 className="text-balance text-[1.9rem] font-black leading-[1.08] text-slate-950 sm:text-5xl lg:text-[3.35rem]">
            <Link href={`/blog/${post.slug}`} className="transition-colors hover:text-brand-700">
              {post.title}
            </Link>
          </h1>

          {post.excerpt && (
            <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-slate-600 sm:text-lg">
              {post.excerpt}
            </p>
          )}

          <Link
            href={`/blog/${post.slug}`}
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/20 transition-colors hover:bg-brand-700"
          >
            Read article <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>

        {post.featured_image ? (
          <div className="relative order-1 w-full overflow-hidden rounded-[24px] bg-slate-100 shadow-xl ring-1 ring-white/80 lg:order-none" style={{ aspectRatio: '4 / 3' }} aria-hidden="true">
            <Image
              src={post.featured_image}
              alt=""
              fill
              priority
              fetchPriority="high"
              unoptimized={post.featured_image.startsWith('http')}
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
        ) : (
          <div className="order-1 w-full rounded-[24px] bg-gradient-to-br from-blue-400 to-violet-600 shadow-xl lg:order-none" style={{ aspectRatio: '4 / 3' }} aria-hidden="true" />
        )}
      </div>
    </section>
  )
}
