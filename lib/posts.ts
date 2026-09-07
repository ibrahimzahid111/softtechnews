import { cache } from 'react'
import type { Category, Post, SeoMeta } from '@/types/database'
import { isDatabaseEnabled, prisma } from './prisma'
import { stripHtml } from './sanitize'
import { getLocalPost, LOCAL_CATEGORIES, LOCAL_POSTS } from './local-content'
import { getSupabaseAdmin } from './supabase-admin'

export const POSTS_PER_PAGE = 9

export interface PostListItem {
  id: string
  slug: string
  title: string
  excerpt: string
  featured_image: string | null
  category: string
  published_at: string
}

export const COMPARISON_SLUG_LIST = [
  'notion-vs-evernote-comparison',
  'chatgpt-vs-other-ai-tools',
  'google-docs-vs-microsoft-word',
  'best-ai-for-beginners-chatgpt-claude-gemini',
  'claude-vs-chatgpt-vs-gemini-beginners-2026',
  'canva-vs-photoshop-for-beginners',
] as const
export const COMPARISON_SLUGS = new Set<string>(COMPARISON_SLUG_LIST)

export function effectiveCategory(post: Pick<PostListItem, 'slug' | 'category'>): string {
  return COMPARISON_SLUGS.has(post.slug) ? 'comparisons' : post.category
}

function dateString(value: Date | string | null | undefined): string {
  if (!value) return ''
  return value instanceof Date ? value.toISOString() : value
}

function normalizePost<T extends { slug: string; category: string }>(post: T): T {
  const category = effectiveCategory(post)
  return category === post.category ? post : { ...post, category }
}

function serializePost<T extends { published_at: Date | string | null; created_at?: Date | string | null; updated_at?: Date | string | null }>(post: T) {
  return {
    ...post,
    published_at: dateString(post.published_at),
    ...(post.created_at !== undefined ? { created_at: dateString(post.created_at) } : {}),
    ...(post.updated_at !== undefined ? { updated_at: dateString(post.updated_at) } : {}),
  }
}

const listSelect = { id: true, slug: true, title: true, excerpt: true, featured_image: true, category: true, published_at: true } as const

const memCache = new Map<string, { data: unknown; ts: number }>()
// Post edits must be visible immediately from the admin editor. A process
// cache here can otherwise keep serving the previous article after save.
const CACHE_TTL = 0
const LATEST_POSTS_TIMEOUT_MS = 5000

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => {
      setTimeout(() => reject(new Error(`Database query timed out after ${timeoutMs}ms`)), timeoutMs)
    }),
  ])
}

function localPublishedPosts() {
  const now = Date.now()
  return LOCAL_POSTS
    .filter((post) => {
      const publishedAt = new Date(post.published_at).getTime()
      return Number.isFinite(publishedAt) && publishedAt <= now
    })
    .map(normalizePost)
}

function withCache<T>(key: string, fn: () => Promise<T>, fallback: T): Promise<T> {
  if (!isDatabaseEnabled) return Promise.resolve(fallback)
  const now = Date.now()
  const hit = memCache.get(key)
  if (hit && now - hit.ts < CACHE_TTL) return Promise.resolve(hit.data as T)
  return fn().then((data) => {
    memCache.set(key, { data, ts: Date.now() })
    return data
  }).catch(() => {
    memCache.set(key, { data: fallback, ts: Date.now() })
    return fallback
  })
}

export const getPostBySlug = cache((slug: string): Promise<Post | null> => {
  if (!isDatabaseEnabled) {
    const post = getLocalPost(slug)
    return Promise.resolve(post ? normalizePost(post) : null)
  }
  return withCache(`post:${slug}`, async () => {
    let post
    try {
      post = await prisma.post.findFirst({ where: { slug, published: true, published_at: { lte: new Date() } } })
    } catch {
      const { data, error } = await getSupabaseAdmin().from('posts').select('*').eq('slug', slug).eq('published', true).lte('published_at', new Date().toISOString()).maybeSingle()
      if (error) throw error
      post = data as Post | null
    }
    if (post) return normalizePost(serializePost(post) as Post)
    const localPost = getLocalPost(slug)
    return localPost ? normalizePost(localPost) : null
  }, (() => {
    const localPost = getLocalPost(slug)
    return localPost ? normalizePost(localPost) : null
  })())
})

export const getSeoMeta = cache((postId: string): Promise<SeoMeta | null> => {
  if (!isDatabaseEnabled) return Promise.resolve(null)
  return withCache(`seo:${postId}`, async () => {
    const seo = await prisma.seoMeta.findFirst({
      where: { post_id: postId },
      select: {
        id: true, post_id: true, meta_title: true, meta_description: true,
        og_title: true, og_description: true, og_image: true, canonical_url: true, focus_keyword: true, created_at: true,
      },
    })
    return seo ? ({ ...seo, created_at: seo.created_at.toISOString() } as SeoMeta) : null
  }, null)
})

export function getPaginatedPosts(page: number, categorySlug?: string) {
  if (!isDatabaseEnabled) {
    const safePage = Math.max(1, Math.floor(page) || 1)
    const from = (safePage - 1) * POSTS_PER_PAGE
    const posts = localPublishedPosts()
    const matching = categorySlug ? posts.filter((post) => post.category === categorySlug) : posts
    return Promise.resolve({ posts: matching.slice(from, from + POSTS_PER_PAGE), totalCount: matching.length, totalPages: Math.max(1, Math.ceil(matching.length / POSTS_PER_PAGE)) })
  }
  return withCache(`paginated:${page}:${categorySlug || 'all'}`, async () => {
    const safePage = Math.max(1, Math.floor(page) || 1)
    const from = (safePage - 1) * POSTS_PER_PAGE
    const categoryWhere = categorySlug === 'comparisons'
      ? { slug: { in: [...COMPARISON_SLUG_LIST] } }
      : categorySlug
        ? { category: categorySlug, slug: { notIn: [...COMPARISON_SLUG_LIST] } }
        : {}
    const where = { published: true, published_at: { lte: new Date() }, ...categoryWhere }
    const [rows, totalCount] = await prisma.$transaction([
      prisma.post.findMany({ where, select: listSelect, orderBy: { published_at: 'desc' }, skip: from, take: POSTS_PER_PAGE }),
      prisma.post.count({ where }),
    ])
    if (totalCount === 0) {
      const fallbackPosts = localPublishedPosts()
      const fallbackMatching = categorySlug ? fallbackPosts.filter((post) => post.category === categorySlug) : fallbackPosts
      return {
        posts: fallbackMatching.slice(from, from + POSTS_PER_PAGE),
        totalCount: fallbackMatching.length,
        totalPages: Math.max(1, Math.ceil(fallbackMatching.length / POSTS_PER_PAGE)),
      }
    }
    const posts = rows.map((post) => {
      const serialized = serializePost(post) as PostListItem
      return normalizePost(serialized)
    })
    return { posts, totalCount, totalPages: Math.max(1, Math.ceil(totalCount / POSTS_PER_PAGE)) }
  }, (() => {
    const safePage = Math.max(1, Math.floor(page) || 1)
    const from = (safePage - 1) * POSTS_PER_PAGE
    const fallbackPosts = localPublishedPosts()
    const fallbackMatching = categorySlug ? fallbackPosts.filter((post) => post.category === categorySlug) : fallbackPosts
    return {
      posts: fallbackMatching.slice(from, from + POSTS_PER_PAGE),
      totalCount: fallbackMatching.length,
      totalPages: Math.max(1, Math.ceil(fallbackMatching.length / POSTS_PER_PAGE)),
    }
  })())
}

export const getLatestPosts = cache((limit = POSTS_PER_PAGE): Promise<PostListItem[]> => {
  if (!isDatabaseEnabled) return Promise.resolve(localPublishedPosts().slice(0, limit))
  return withCache(`latest:${limit}`, async () => {
    const rows = await withTimeout(
      prisma.post.findMany({ where: { published: true, published_at: { lte: new Date() } }, select: listSelect, orderBy: { published_at: 'desc' }, take: limit }),
      LATEST_POSTS_TIMEOUT_MS,
    )
    if (rows.length === 0) return localPublishedPosts().slice(0, limit)
    return rows.map((post) => {
      const serialized = serializePost(post) as PostListItem
      return normalizePost(serialized)
    })
  }, localPublishedPosts().slice(0, limit))
})

export function getFeaturedPost(): Promise<Post | null> {
  if (!isDatabaseEnabled) return Promise.resolve(localPublishedPosts()[0] ?? null)
  return withCache('featured', async () => {
    const post = await prisma.post.findFirst({ where: { published: true, published_at: { lte: new Date() } }, orderBy: { published_at: 'desc' } })
    if (post) return normalizePost(serializePost(post) as Post)
    return localPublishedPosts()[0] ?? null
  }, localPublishedPosts()[0] ?? null)
}

export const getCategories = cache((): Promise<Category[]> => {
  if (!isDatabaseEnabled) return Promise.resolve(LOCAL_CATEGORIES.filter((c) => !['cybersecurity', 'programming'].includes(c.slug)))
  return withCache('categories', async () => {
    const rows = await prisma.category.findMany({ orderBy: { name: 'asc' } })
    return rows.map((category) => ({ ...category, created_at: category.created_at.toISOString() })) as Category[]
  }, [])
})

export function getCategoryBySlug(slug: string): Promise<Category | null> {
  if (!isDatabaseEnabled) return Promise.resolve(LOCAL_CATEGORIES.find((c) => c.slug === slug) ?? null)
  return withCache(`category:${slug}`, async () => {
    const category = await prisma.category.findUnique({ where: { slug } })
    return category ? ({ ...category, created_at: category.created_at.toISOString() } as Category) : null
  }, null)
}

export const getRelatedPosts = cache((category: string, excludeSlug: string, limit = 3): Promise<PostListItem[]> => {
  if (!isDatabaseEnabled) return Promise.resolve(localPublishedPosts().filter((p) => p.category === category && p.slug !== excludeSlug).slice(0, limit))
  return withCache(`related:${category}:${excludeSlug}:${limit}`, async () => {
    const where = category === 'comparisons'
      ? { published: true, published_at: { lte: new Date() }, slug: { in: [...COMPARISON_SLUG_LIST], not: excludeSlug } }
      : { published: true, published_at: { lte: new Date() }, category, slug: { notIn: [...COMPARISON_SLUG_LIST], not: excludeSlug } }
    const rows = await prisma.post.findMany({ where, select: listSelect, orderBy: { published_at: 'desc' }, take: limit })
    if (rows.length === 0) return localPublishedPosts().filter((p) => p.category === category && p.slug !== excludeSlug).slice(0, limit)
    return rows.map((post) => normalizePost(serializePost(post) as PostListItem))
  }, localPublishedPosts().filter((p) => p.category === category && p.slug !== excludeSlug).slice(0, limit))
})

export function searchPosts(term: string, page = 1) {
  if (!isDatabaseEnabled) {
    const cleaned = term.trim()
    const safePage = Math.max(1, Math.floor(page) || 1)
    const from = (safePage - 1) * POSTS_PER_PAGE
    if (!cleaned) return Promise.resolve({ posts: [], totalCount: 0, totalPages: 0 })
    const matching = localPublishedPosts().filter((post) => `${post.title} ${post.excerpt} ${stripHtml(post.content)}`.toLowerCase().includes(cleaned.toLowerCase()))
    return Promise.resolve({ posts: matching.slice(from, from + POSTS_PER_PAGE), totalCount: matching.length, totalPages: Math.max(1, Math.ceil(matching.length / POSTS_PER_PAGE)) })
  }
  return withCache(`search:${term}:${page}`, async () => {
    const cleaned = term.trim()
    const safePage = Math.max(1, Math.floor(page) || 1)
    const from = (safePage - 1) * POSTS_PER_PAGE
    if (!cleaned) return { posts: [], totalCount: 0, totalPages: 0 }
    const where = { published: true, published_at: { lte: new Date() }, OR: [{ title: { contains: cleaned, mode: 'insensitive' as const } }, { excerpt: { contains: cleaned, mode: 'insensitive' as const } }] }
    const [rows, totalCount] = await prisma.$transaction([
      prisma.post.findMany({ where, select: listSelect, orderBy: { published_at: 'desc' }, skip: from, take: POSTS_PER_PAGE }),
      prisma.post.count({ where }),
    ])
    if (totalCount === 0) {
      const fallbackMatching = localPublishedPosts().filter((post) => `${post.title} ${post.excerpt} ${stripHtml(post.content)}`.toLowerCase().includes(cleaned.toLowerCase()))
      return { posts: fallbackMatching.slice(from, from + POSTS_PER_PAGE), totalCount: fallbackMatching.length, totalPages: Math.max(1, Math.ceil(fallbackMatching.length / POSTS_PER_PAGE)) }
    }
    return { posts: rows.map((post) => normalizePost(serializePost(post) as PostListItem)), totalCount, totalPages: Math.max(1, Math.ceil(totalCount / POSTS_PER_PAGE)) }
  }, (() => {
    const cleaned = term.trim()
    const safePage = Math.max(1, Math.floor(page) || 1)
    const from = (safePage - 1) * POSTS_PER_PAGE
    if (!cleaned) return { posts: [], totalCount: 0, totalPages: 0 }
    const fallbackMatching = localPublishedPosts().filter((post) => `${post.title} ${post.excerpt} ${stripHtml(post.content)}`.toLowerCase().includes(cleaned.toLowerCase()))
    return { posts: fallbackMatching.slice(from, from + POSTS_PER_PAGE), totalCount: fallbackMatching.length, totalPages: Math.max(1, Math.ceil(fallbackMatching.length / POSTS_PER_PAGE)) }
  })())
}

export function readingTime(content: string | null | undefined): number {
  const words = stripHtml(content).split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 225))
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
}

export function parsePageParam(value: string | undefined): number {
  const page = Number.parseInt(value || '1', 10)
  return Number.isFinite(page) && page > 0 ? page : 1
}

export function humanizeSlug(slug: string): string {
  return slug.split(/[-_]/).filter(Boolean).map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
}
