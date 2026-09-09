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
    description:
      'Softtechnews is your source for clear technology news, software guides, AI tutorials, app reviews, and practical tech insights for everyday users.',
    keywords: [
      'softtechnews',
      'soft tech news',
      'technology news',
      'tech news and insights',
      'AI tutorials',
      'software guides',
      'app reviews',
    ],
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
        <section className="mt-8 bg-white">
          <div className="mx-auto max-w-[1160px] px-5 py-10 sm:px-8 lg:px-12">
            <div className="max-w-4xl space-y-12">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-brand-600">Who we are</p>
                <h2 className="mt-3 text-3xl font-black text-slate-950">About Softtechnews</h2>
                <p className="mt-5 leading-7 text-slate-600">
                  <Link href="/about-us" className="font-semibold text-slate-800 underline decoration-slate-300 underline-offset-2 transition-colors hover:text-brand-600 hover:decoration-brand-400">Softtechnews</Link>, also known as Soft Tech News, is a practical technology news and tutorials website for beginners, students, creators, and small business owners. We publish clear, step-by-step guides on{' '}
                  <Link href="/category/artificial-intelligence" className="font-medium text-slate-800 underline decoration-slate-300 underline-offset-2 transition-colors hover:text-brand-600 hover:decoration-brand-400">AI tools</Link>,{' '}
                  <Link href="/category/software" className="font-medium text-slate-800 underline decoration-slate-300 underline-offset-2 transition-colors hover:text-brand-600 hover:decoration-brand-400">software tutorials</Link>,{' '}
                  Windows optimization, apps, cybersecurity, and productivity tips. Our goal is to help you learn faster, work smarter, and make confident decisions without getting lost in complicated tech jargon. Whether you are looking for the latest tech news, a beginner-friendly software explanation, or an honest comparison before choosing a tool, Softtechnews brings useful information together in one easy-to-follow place. Explore our{' '}
                  <Link href="/category/artificial-intelligence" className="font-medium text-slate-800 underline decoration-slate-300 underline-offset-2 transition-colors hover:text-brand-600 hover:decoration-brand-400">AI Guides</Link>,{' '}
                  <Link href="/category/software" className="font-medium text-slate-800 underline decoration-slate-300 underline-offset-2 transition-colors hover:text-brand-600 hover:decoration-brand-400">Software Reviews</Link>,{' '}
                  <Link href="/category/apps" className="font-medium text-slate-800 underline decoration-slate-300 underline-offset-2 transition-colors hover:text-brand-600 hover:decoration-brand-400">App Guides</Link>, and{' '}
                  <Link href="/category/comparisons" className="font-medium text-slate-800 underline decoration-slate-300 underline-offset-2 transition-colors hover:text-brand-600 hover:decoration-brand-400">Comparisons</Link>.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-black text-slate-950">Start with these guides</h2>
                <p className="mt-3 leading-7 text-slate-600">
                  If you are new here, start with these popular tech and AI tutorials. These guides are suitable for beginners and will help you quickly learn useful tools, solve common computer problems, and discover better ways to work. Soft Tech News articles explain each topic in plain language, with practical steps and helpful context instead of unnecessary technical jargon. We research, test, and reference official documentation whenever possible so our technology news, software recommendations, and how-to guides remain accurate, useful, and easy to trust. Start with our{' '}
                  <Link href="/blog/best-ai-for-beginners-chatgpt-claude-gemini" className="font-medium text-slate-800 underline decoration-slate-300 underline-offset-2 transition-colors hover:text-brand-600 hover:decoration-brand-400">Best AI for Beginners</Link>,{' '}
                  <Link href="/blog/how-to-speed-up-windows-laptop" className="font-medium text-slate-800 underline decoration-slate-300 underline-offset-2 transition-colors hover:text-brand-600 hover:decoration-brand-400">Speed Up Windows</Link>, or{' '}
                  <Link href="/blog/how-to-use-canva-for-beginners" className="font-medium text-slate-800 underline decoration-slate-300 underline-offset-2 transition-colors hover:text-brand-600 hover:decoration-brand-400">Canva for Beginners</Link>. You can also explore the official{' '}
                  <a href="https://openai.com" target="_blank" rel="noopener noreferrer" className="font-medium text-slate-800 underline decoration-slate-300 underline-offset-2 transition-colors hover:text-brand-600 hover:decoration-brand-400">OpenAI</a>{' '}
                  and{' '}
                  <a href="https://anthropic.com" target="_blank" rel="noopener noreferrer" className="font-medium text-slate-800 underline decoration-slate-300 underline-offset-2 transition-colors hover:text-brand-600 hover:decoration-brand-400">Anthropic</a> resources.
                </p>
              </div>
            </div>
          </div>
        </section>
      </Suspense>
    </>
  )
}
