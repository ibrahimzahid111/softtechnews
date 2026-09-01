export interface Post {
  id: string
  slug: string
  title: string
  excerpt: string
  content: string
  featured_image: string | null
  category: string
  published_at: string
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  slug: string
  name: string
  description: string | null
  created_at: string
}

export interface SeoMeta {
  id: string
  post_id: string
  meta_title: string | null
  meta_description: string | null
  og_title: string | null
  og_description: string | null
  og_image: string | null
  canonical_url: string | null
  focus_keyword: string | null
  created_at: string
}

export interface PostWithSeo extends Post {
  seo_meta: SeoMeta | null
}