import Link from 'next/link'
import { Suspense } from 'react'
import type { Metadata } from 'next'
import Hero from '@/components/Hero'
import PostCard from '@/components/PostCard'
import { getLatestPosts, readingTime } from '@/lib/posts'
import { SITE, SITE_URL } from '@/lib/site'

// Rebuild at most hourly so new posts appear without a redeploy.
export const revalidate = 3600

export const metadata: Metadata = {
  title: SITE.title,
  description: SITE.description,
  alternates: { canonical: '/' },
}

export default async function HomePage() {
  const posts = await getLatestPosts(10)

  const [featured, ...rest] = posts

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.name,
    url: SITE_URL,
    description: SITE.description,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_URL}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {featured && (
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <Hero
            post={featured}
            readingMinutes={readingTime(featured.excerpt)}
          />
        </div>
      )}

      {posts.length === 0 ? (
        <div className="py-24 text-center">
          <p className="text-gray-400">No posts published yet.</p>
        </div>
      ) : (
        <div className="mx-auto max-w-[1360px] px-5 pt-4 sm:px-8 lg:px-12">
              <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((post, index) => (
                  <PostCard key={post.id} post={post} priority={index === 0} />
                ))}
              </div>

              <div className="mt-12 flex justify-center">
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 shadow-soft transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-700"
                >
                  See More Articles
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
        </div>
      )}

      <Suspense fallback={null}>
        <section className="mt-20 bg-white">
          <div className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 lg:px-12">
            <div className="max-w-4xl space-y-12">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-brand-600">Who we are</p>
                <h2 className="mt-3 text-3xl font-black text-slate-950">About Softtechnews</h2>
                <p className="mt-5 leading-7 text-slate-600">
                  Softtechnews is a tech and AI tutorials site for beginners, students, and small
                  business owners. We publish simple, step-by-step guides on AI tools, software
                  tutorials, Windows optimization, and productivity tips. Our goal is to help you
                  learn faster, work smarter, and avoid getting lost in complicated tech jargon.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-black text-slate-950">Start with these guides</h2>
                <p className="mt-3 leading-7 text-slate-600">
                  If you are new here, start with these popular tech and AI tutorials. These guides
                  are suitable for beginners and will help you quickly learn useful tools and tips.
                  We also share news and insights from trusted sources like{' '}
                  <a href="https://ai.google/" target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-600 hover:text-brand-700">Google AI</a>{' '}
                  and{' '}
                  <a href="https://learn.microsoft.com/" target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-600 hover:text-brand-700">Microsoft Learn</a>.
                </p>
              </div>
            </div>
          </div>
        </section>
      </Suspense>
    </>
  )
}
