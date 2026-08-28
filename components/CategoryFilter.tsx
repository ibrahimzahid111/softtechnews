'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { Category } from '@/types/database'
import type { PostListItem } from '@/lib/posts'
import PostCard from './PostCard'

interface CategoryFilterProps {
  categories: Category[]
  posts?: PostListItem[]
  activeSlug?: string
}

export default function CategoryFilter({ categories, posts, activeSlug }: CategoryFilterProps) {
  const [filterSlug, setFilterSlug] = useState<string | null>(activeSlug ?? null)

  if (categories.length === 0) return null

  const isClientMode = !!posts
  const activeSlugFinal = isClientMode ? filterSlug : activeSlug

  const filtered = isClientMode && filterSlug
    ? posts.filter((post) => post.category === filterSlug)
    : posts ?? []

  const pill = 'shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer'

  return (
    <>
      <nav
        className="flex gap-1 overflow-x-auto rounded-2xl border border-gray-200/70 bg-white p-1.5 shadow-soft [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Filter by category"
      >
        {isClientMode ? (
          <button
            type="button"
            onClick={() => setFilterSlug(null)}
            aria-current={!activeSlugFinal ? 'page' : undefined}
            className={`${pill} ${
              !activeSlugFinal
                ? 'bg-brand-600 text-white shadow-sm'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            }`}
          >
            All
          </button>
        ) : (
          <Link
            href="/"
            aria-current={!activeSlug ? 'page' : undefined}
            className={`${pill} ${
              !activeSlug
                ? 'bg-brand-600 text-white shadow-sm'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            }`}
          >
            All
          </Link>
        )}
        {categories.map((category) => {
          const active = category.slug === activeSlugFinal
          return isClientMode ? (
            <button
              key={category.slug}
              type="button"
              onClick={() => setFilterSlug(category.slug)}
              aria-current={active ? 'page' : undefined}
              className={`${pill} ${
                active
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              {category.name}
            </button>
          ) : (
            <Link
              key={category.slug}
              href={`/category/${category.slug}`}
              aria-current={active ? 'page' : undefined}
              className={`${pill} ${
                active
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              {category.name}
            </Link>
          )
        })}
      </nav>

      {isClientMode && (
        <div className="mt-10 grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((post, index) => (
            <PostCard key={post.id} post={post} priority={index === 0} />
          ))}
          {filtered.length === 0 && (
            <p className="py-12 text-center text-slate-400 sm:col-span-2 lg:col-span-3">No articles in this category yet.</p>
          )}
        </div>
      )}
    </>
  )
}
