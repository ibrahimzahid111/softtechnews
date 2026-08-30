import { cache } from 'react'
import type { Category, Post, SeoMeta } from '@/types/database'
import { isDatabaseEnabled, prisma } from './prisma'
import { stripHtml } from './sanitize'
import { getLocalPost, LOCAL_CATEGORIES, LOCAL_POSTS } from './local-content'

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
const CACHE_TTL = 60_000

function withCache<T>(key: string, fn: () => Promise<T>): Promise<T> {
  if (!isDatabaseEnabled) return fn()
  const now = Date.now()
  const hit = memCache.get(key)
  if (hit && now - hit.ts < CACHE_TTL) return Promise.resolve(hit.data as T)
  return fn().then((data) => {
    memCache.set(key, { data, ts: Date.now() })
    return data
  })
}

export const getPostBySlug = cache((slug: string): Promise<Post | null> => {
  if (!isDatabaseEnabled) {
    const post = getLocalPost(slug)
    return Promise.resolve(post ? normalizePost(post) : null)
  }
  return withCache(`post:${slug}`, async () => {
    try {
      const post = await prisma.post.findFirst({ where: { slug, published: true, published_at: { lte: new Date() } } })
      return post ? normalizePost(serializePost(post) as Post) : null
    } catch (error) {
      console.error(`Error fetching post "${slug}":`, error)
      return null
    }
  })
})

export const getSeoMeta = cache((postId: string): Promise<SeoMeta | null> => {
  if (!isDatabaseEnabled) return Promise.resolve(null)
  return withCache(`seo:${postId}`, async () => {
    try {
      const seo = await prisma.seoMeta.findFirst({
        where: { post_id: postId },
        select: {
          id: true, post_id: true, meta_title: true, meta_description: true,
          og_title: true, og_description: true, og_image: true, canonical_url: true, created_at: true,
        },
      })
      return seo ? ({ ...seo, created_at: seo.created_at.toISOString() } as SeoMeta) : null
    } catch (error) {
      console.error(`Error fetching SEO metadata for ${postId}:`, error)
      return null
    }
  })
})

export function getPaginatedPosts(page: number, categorySlug?: string) {
  if (!isDatabaseEnabled) {
    const safePage = Math.max(1, Math.floor(page) || 1)
    const from = (safePage - 1) * POSTS_PER_PAGE
    const posts = LOCAL_POSTS.map(normalizePost)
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
    try {
      const [rows, totalCount] = await prisma.$transaction([
        prisma.post.findMany({ where, select: listSelect, orderBy: { published_at: 'desc' }, skip: from, take: POSTS_PER_PAGE }),
        prisma.post.count({ where }),
      ])
  const posts = rows.map((post) => {
    const serialized = serializePost(post) as PostListItem
    return normalizePost(serialized)
  })
      return { posts, totalCount, totalPages: Math.max(1, Math.ceil(totalCount / POSTS_PER_PAGE)) }
    } catch (error) {
      console.error('Error fetching posts:', error)
      return { posts: [], totalCount: 0, totalPages: 0 }
    }
  })
}

export const getLatestPosts = cache((limit = POSTS_PER_PAGE): Promise<PostListItem[]> => {
  if (!isDatabaseEnabled) return Promise.resolve(LOCAL_POSTS.slice(0, limit).map(normalizePost))
  return withCache(`latest:${limit}`, async () => {
    try {
      const rows = await prisma.post.findMany({ where: { published: true, published_at: { lte: new Date() } }, select: listSelect, orderBy: { published_at: 'desc' }, take: limit })
      return rows.map((post) => {
        const serialized = serializePost(post) as PostListItem
        return normalizePost(serialized)
      })
    } catch (error) {
      console.error('Error fetching latest posts:', error)
      return []
    }
  })
})

export function getFeaturedPost(): Promise<Post | null> {
  if (!isDatabaseEnabled) return Promise.resolve(LOCAL_POSTS[0] ? normalizePost(LOCAL_POSTS[0]) : null)
  return withCache('featured', async () => {
    try {
      const post = await prisma.post.findFirst({ where: { published: true, published_at: { lte: new Date() } }, orderBy: { published_at: 'desc' } })
      return post ? normalizePost(serializePost(post) as Post) : null
    } catch (error) {
      console.error('Error fetching featured post:', error)
      return null
    }
  })
}

export const getCategories = cache((): Promise<Category[]> => {
  if (!isDatabaseEnabled) return Promise.resolve(LOCAL_CATEGORIES.filter((c) => !['cybersecurity', 'programming'].includes(c.slug)))
  return withCache('categories', async () => {
    try {
      const rows = await prisma.category.findMany({ orderBy: { name: 'asc' } })
      return rows.map((category) => ({ ...category, created_at: category.created_at.toISOString() })) as Category[]
    } catch (error) {
      console.error('Error fetching categories:', error)
      return []
    }
  })
})

export function getCategoryBySlug(slug: string): Promise<Category | null> {
  if (!isDatabaseEnabled) return Promise.resolve(LOCAL_CATEGORIES.find((c) => c.slug === slug) ?? null)
  return withCache(`category:${slug}`, async () => {
    try {
      const category = await prisma.category.findUnique({ where: { slug } })
      return category ? ({ ...category, created_at: category.created_at.toISOString() } as Category) : null
    } catch (error) {
      console.error(`Error fetching category "${slug}":`, error)
      return null
    }
  })
}

export const getRelatedPosts = cache((category: string, excludeSlug: string, limit = 3): Promise<PostListItem[]> => {
  if (!isDatabaseEnabled) return Promise.resolve(LOCAL_POSTS.map(normalizePost).filter((p) => p.category === category && p.slug !== excludeSlug).slice(0, limit))
  return withCache(`related:${category}:${excludeSlug}:${limit}`, async () => {
    const where = category === 'comparisons'
      ? { published: true, published_at: { lte: new Date() }, slug: { in: [...COMPARISON_SLUG_LIST], not: excludeSlug } }
      : { published: true, published_at: { lte: new Date() }, category, slug: { notIn: [...COMPARISON_SLUG_LIST], not: excludeSlug } }
    try {
      const rows = await prisma.post.findMany({ where, select: listSelect, orderBy: { published_at: 'desc' }, take: limit })
      return rows.map((post) => normalizePost(serializePost(post) as PostListItem))
    } catch (error) {
      console.error('Error fetching related posts:', error)
      return []
    }
  })
})

export function searchPosts(term: string, page = 1) {
  if (!isDatabaseEnabled) {
    const cleaned = term.trim()
    const safePage = Math.max(1, Math.floor(page) || 1)
    const from = (safePage - 1) * POSTS_PER_PAGE
    if (!cleaned) return Promise.resolve({ posts: [], totalCount: 0, totalPages: 0 })
    const matching = LOCAL_POSTS.map(normalizePost).filter((post) => `${post.title} ${post.excerpt} ${stripHtml(post.content)}`.toLowerCase().includes(cleaned.toLowerCase()))
    return Promise.resolve({ posts: matching.slice(from, from + POSTS_PER_PAGE), totalCount: matching.length, totalPages: Math.max(1, Math.ceil(matching.length / POSTS_PER_PAGE)) })
  }
  return withCache(`search:${term}:${page}`, async () => {
    const cleaned = term.trim()
    const safePage = Math.max(1, Math.floor(page) || 1)
    const from = (safePage - 1) * POSTS_PER_PAGE
    if (!cleaned) return { posts: [], totalCount: 0, totalPages: 0 }
    const where = { published: true, published_at: { lte: new Date() }, OR: [{ title: { contains: cleaned, mode: 'insensitive' as const } }, { excerpt: { contains: cleaned, mode: 'insensitive' as const } }] }
    try {
      const [rows, totalCount] = await prisma.$transaction([
        prisma.post.findMany({ where, select: listSelect, orderBy: { published_at: 'desc' }, skip: from, take: POSTS_PER_PAGE }),
        prisma.post.count({ where }),
      ])
      return { posts: rows.map((post) => normalizePost(serializePost(post) as PostListItem)), totalCount, totalPages: Math.max(1, Math.ceil(totalCount / POSTS_PER_PAGE)) }
    } catch (error) {
      console.error('Error searching posts:', error)
      return { posts: [], totalCount: 0, totalPages: 0 }
    }
  })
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
