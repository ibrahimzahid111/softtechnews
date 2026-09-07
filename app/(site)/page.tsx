import Link from 'next/link'
import { Suspense } from 'react'
import type { Metadata } from 'next'
import Hero from '@/components/Hero'
import PostCard from '@/components/PostCard'
import { getLatestPosts, readingTime } from '@/lib/posts'
import { SITE, SITE_URL } from '@/lib/site'

// Rebuild at most hourly so new posts appear without a redeploy.
export const revalidate = 3600

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ s?: string; k?: string }>
}): Promise<Metadata> {
  const { s, k } = await searchParams
  return {
    title: SITE.title,
    description: SITE.description,
    alternates: { canonical: '/' },
    robots: s || k ? { index: false, follow: true } : undefined,
  }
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
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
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
        <div className="mx-auto max-w-[1160px] px-5 pt-4 sm:px-8 lg:px-12">
              <div className="mt-10">
                <p className="text-xs font-extrabold uppercase tracking-wider text-brand-600">Latest</p>
                <h2 className="mt-2 text-3xl font-black text-slate-950">Recent Articles</h2>
              </div>
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
                  <Link href="/about" className="font-semibold text-slate-800 underline decoration-slate-300 underline-offset-2 transition-colors hover:text-brand-600 hover:decoration-brand-400">Softtechnews</Link> is a tech and AI tutorials site for beginners, students, and small
                  business owners. We publish simple, step-by-step guides on{' '}
                  <Link href="/category/artificial-intelligence" className="font-medium text-slate-800 underline decoration-slate-300 underline-offset-2 transition-colors hover:text-brand-600 hover:decoration-brand-400">AI tools</Link>,{' '}
                  <Link href="/category/software" className="font-medium text-slate-800 underline decoration-slate-300 underline-offset-2 transition-colors hover:text-brand-600 hover:decoration-brand-400">software tutorials</Link>,{' '}
                  Windows optimization, and productivity tips. Our goal is to help you
                  learn faster, work smarter, and avoid getting lost in complicated tech jargon.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link href="/category/artificial-intelligence" className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-500" aria-hidden="true" />
                    AI Guides
                  </Link>
                  <Link href="/category/software" className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-500" aria-hidden="true" />
                    Software Reviews
                  </Link>
                  <Link href="/category/apps" className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-500" aria-hidden="true" />
                    App Guides
                  </Link>
                  <Link href="/category/comparisons" className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-500" aria-hidden="true" />
                    Comparisons
                  </Link>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-black text-slate-950">Start with these guides</h2>
                <p className="mt-3 leading-7 text-slate-600">
                  If you are new here, start with these popular tech and AI tutorials. These guides
                  are suitable for beginners and will help you quickly learn useful tools and tips.
                  We research, test, and reference official documentation to bring you accurate,
                  up-to-date tutorials that you can trust.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link href="/blog/best-ai-for-beginners-chatgpt-claude-gemini" className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-700">
                    Best AI for Beginners
                  </Link>
                  <Link href="/blog/how-to-speed-up-windows-laptop" className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-700">
                    Speed Up Windows
                  </Link>
                  <Link href="/blog/how-to-use-canva-for-beginners" className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-700">
                    Canva for Beginners
                  </Link>
                  <a href="https://openai.com" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-700">
                    OpenAI
                    <svg className="h-2.5 w-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                    </svg>
                  </a>
                  <a href="https://anthropic.com" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-700">
                    Anthropic
                    <svg className="h-2.5 w-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </Suspense>
    </>
  )
}
