import Link from 'next/link'
import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import PostCard from '@/components/PostCard'
import ShareButtons from '@/components/ShareButtons'
import { isDatabaseEnabled, prisma } from '@/lib/prisma'
import { sanitizeHtml, stripHtml } from '@/lib/sanitize'
import {
  getPostBySlug,
  getRelatedPosts,
  getSeoMeta,
  humanizeSlug,
  readingTime,
} from '@/lib/posts'
import { SITE, SITE_URL, absoluteUrl } from '@/lib/site'

// Keep article pages cached between edits. The admin API calls revalidatePath
// after publishing or updating a post, so edits still become visible without
// forcing every reader to wait for a database query.
export const revalidate = 3600
// Slugs published after the last build should still render on demand.
export const dynamicParams = true

export async function generateStaticParams() {
  if (!isDatabaseEnabled) return []
  try {
    const posts = await prisma.post.findMany({ where: { published: true }, select: { slug: true }, orderBy: { published_at: 'desc' }, take: 500 })
    return posts
  } catch {
    return []
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const post = await getPostBySlug(slug)

  if (!post) {
    return {
      title: 'Post Not Found',
      description: 'The requested post could not be found.',
      robots: { index: false, follow: false },
    }
  }

  const seo = await getSeoMeta(post.id)
  const description =
    seo?.meta_description ?? post.excerpt ?? stripHtml(post.content).slice(0, 160)
  const image = seo?.og_image ?? post.featured_image ?? undefined

  const customCanonical = seo?.canonical_url
  const canonical = customCanonical && (() => {
    try {
      const parsed = new URL(customCanonical, SITE_URL)
      return parsed.origin === SITE_URL && parsed.pathname === `/blog/${post.slug}` ? parsed.pathname : `/blog/${post.slug}`
    } catch {
      return `/blog/${post.slug}`
    }
  })()

  return {
    title: seo?.meta_title ?? post.title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      type: 'article',
      title: seo?.og_title ?? post.title,
      description: seo?.og_description ?? description,
      url: absoluteUrl(`/blog/${post.slug}`),
      siteName: SITE.name,
      publishedTime: post.published_at,
      modifiedTime: post.updated_at ?? post.published_at,
      authors: [SITE.name],
      section: humanizeSlug(post.category),
      images: image ? [{ url: image, alt: post.title, width: 1200, height: 630 }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: seo?.og_title ?? post.title,
      description: seo?.og_description ?? description,
      images: image ? [image] : undefined,
    },
  }
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await getPostBySlug(slug)

  // Return a real 404 status so search engines drop dead URLs.
  if (!post) notFound()

  const [related, seo] = await Promise.all([
    getRelatedPosts(post.category, post.slug, 3),
    getSeoMeta(post.id),
  ])

  const minutes = readingTime(post.content)
  const safeContent = sanitizeHtml(post.content)
  const url = absoluteUrl(`/blog/${post.slug}`)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: seo?.meta_description ?? post.excerpt,
    image: post.featured_image ? [post.featured_image] : undefined,
    datePublished: post.published_at,
    dateModified: post.updated_at ?? post.published_at,
    author: { '@type': 'Organization', name: SITE.name, url: SITE_URL },
    publisher: { '@type': 'Organization', name: SITE.name, url: SITE_URL },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    articleSection: humanizeSlug(post.category),
    wordCount: stripHtml(post.content).split(/\s+/).filter(Boolean).length,
  }

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
      {
        '@type': 'ListItem',
        position: 3,
        name: humanizeSlug(post.category),
        item: `${SITE_URL}/category/${post.category}`,
      },
      { '@type': 'ListItem', position: 4, name: post.title, item: url },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <article className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="pt-8">
          <ol className="flex flex-wrap items-center gap-2 text-xs text-gray-400">
            <li>
              <Link href="/" className="transition-colors hover:text-brand-600">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/blog" className="transition-colors hover:text-brand-600">
                Blog
              </Link>
            </li>
            {post.category !== 'uncategorized' && (
              <>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href={`/category/${post.category}`} className="transition-colors hover:text-brand-600">
                    {humanizeSlug(post.category)}
                  </Link>
                </li>
              </>
            )}
          </ol>
        </nav>

        <header className="pb-8 pt-6">
          <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2">
            {post.category !== 'uncategorized' && (
              <Link href={`/category/${post.category}`} className="inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 transition-colors hover:bg-brand-100">
                {humanizeSlug(post.category)}
              </Link>
            )}
            <span className="text-xs text-gray-400">{minutes} min read</span>
          </div>

          <h1 className="text-balance text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
            {post.title}
          </h1>

        </header>


        <div className="prose-custom pb-10" dangerouslySetInnerHTML={{ __html: safeContent }} />

        <Suspense fallback={<div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="animate-pulse rounded-2xl border border-slate-100 bg-slate-50 p-5">
              <div className="w-full rounded-xl bg-slate-200" style={{ aspectRatio: '16 / 10' }} />
              <div className="mt-4 space-y-2">
                <div className="h-4 w-24 rounded bg-slate-200" />
                <div className="h-5 w-4/5 rounded bg-slate-200" />
              </div>
            </div>
          ))}
        </div>}>
          {related.length > 0 && (
            <section className="py-12">
              <h2 className="mb-8 text-xl font-bold tracking-tight text-gray-900">
                Related articles
              </h2>
<div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((item, index) => (
                  <div key={item.id} className={index === 2 ? 'hidden lg:block' : ''}>
                    <PostCard post={item} showCategory={false} showDate={false} />
                  </div>
                ))}
              </div>
            </section>
          )}
        </Suspense>

        <div className="pb-4">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-medium text-brand-600 transition-colors hover:text-brand-700"
          >
            &larr; Back to all articles
          </Link>
        </div>
      </article>
    </>
  )
}
