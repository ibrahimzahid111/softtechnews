import Link from 'next/link'
import type { Category } from '@/types/database'

interface CategoryTickerProps {
  categories: Category[]
}

/**
 * Infinite marquee of category links. The list is rendered twice inside a
 * 200%-wide track so the -50% keyframe wraps without a visible seam.
 */
export default function CategoryTicker({ categories }: CategoryTickerProps) {
  if (categories.length === 0) return null

  /*
   * With only a handful of categories two copies may not span the viewport,
   * which leaves a visible empty gap mid-scroll. Repeat until there is enough
   * content, then double that for the seamless -50% wrap.
   */
  const MIN_ITEMS = 10
  const repeats = Math.max(1, Math.ceil(MIN_ITEMS / categories.length))
  const base = Array.from({ length: repeats }, () => categories).flat()
  const items = [...base, ...base]

  return (
    <div className="relative overflow-hidden border-y border-gray-200/70 bg-white py-3.5 contain-layout">
      {/* Fade the edges so links slide in and out rather than clipping hard. */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-white to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-white to-transparent"
        aria-hidden="true"
      />

      {/*
        Spacing lives entirely inside each <li> (gap + trailing padding) and the
        track itself has no gap. That makes the track exactly two identical
        copies wide, so -50% lands copy 2 where copy 1 began — no seam. A `gap`
        on the track would add one extra half-gap and cause a visible hitch.
      */}
      <ul className="ticker-track flex w-max animate-ticker items-center will-change-transform">
        {items.map((category, index) => (
          <li key={`${category.slug}-${index}`} className="flex items-center gap-10 pr-10">
            <Link
              href={`/category/${category.slug}`}
              // Everything past the first copy is decorative: hide from AT and tab order.
              aria-hidden={index >= categories.length ? true : undefined}
              tabIndex={index >= categories.length ? -1 : undefined}
              className="whitespace-nowrap text-xs font-bold uppercase tracking-wider text-gray-500 transition-colors hover:text-brand-600"
            >
              {category.name}
            </Link>
            <span className="h-1.5 w-1.5 rounded-full bg-brand-400" aria-hidden="true" />
          </li>
        ))}
      </ul>
    </div>
  )
}
