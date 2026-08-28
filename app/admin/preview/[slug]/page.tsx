import { notFound } from 'next/navigation'
import { isDatabaseEnabled, prisma } from '@/lib/prisma'
import { sanitizeHtml } from '@/lib/sanitize'
import { getPostBySlug, readingTime } from '@/lib/posts'

export const dynamic = 'force-dynamic'

export default async function AdminPreviewPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params

  let post = null
  if (isDatabaseEnabled) {
    try {
      const row = await prisma.post.findFirst({ where: { slug } })
      if (row) post = { ...row }
    } catch { /* ignore */ }
  }

  if (!post) notFound()

  const safeContent = sanitizeHtml(post.content)
  const minutes = readingTime(post.content)

  return (
    <div className="min-h-screen bg-white">
      <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-sm text-amber-800 font-semibold">
        Admin Preview — {post.published ? 'Published' : 'Draft'}
      </div>
      <article className="mx-auto max-w-[780px] px-5 py-10 sm:px-8">
        {post.featured_image && (
          <img src={post.featured_image} alt={post.title} className="w-full rounded-xl object-cover max-h-[400px] mb-8" />
        )}
        <h1 className="text-4xl font-black text-slate-900 leading-tight">{post.title}</h1>
        <p className="mt-3 text-sm text-slate-500">{minutes} min read · {post.category}</p>
        <div className="prose prose-slate mt-8 max-w-none" dangerouslySetInnerHTML={{ __html: safeContent }} />
      </article>
    </div>
  )
}
