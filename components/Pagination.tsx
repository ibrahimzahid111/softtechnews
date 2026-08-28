import Link from 'next/link'

interface PaginationProps {
  currentPage: number
  totalPages: number
  basePath: string
  query?: Record<string, string>
}

function buildPageList(current: number, total: number): (number | null)[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)

  const pages = new Set<number>([1, total, current])
  if (current > 1) pages.add(current - 1)
  if (current < total) pages.add(current + 1)
  if (current <= 3) pages.add(2).add(3).add(4)
  if (current >= total - 2) pages.add(total - 1).add(total - 2).add(total - 3)

  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)

  const result: (number | null)[] = []
  let previous = 0
  for (const page of sorted) {
    if (previous && page - previous > 1) result.push(null)
    result.push(page)
    previous = page
  }
  return result
}

export default function Pagination({ currentPage, totalPages, basePath, query }: PaginationProps) {
  if (totalPages <= 1) return null

  const page = Math.min(Math.max(1, currentPage), totalPages)
  const pages = buildPageList(page, totalPages)

  function href(target: number) {
    const params = new URLSearchParams(query)
    if (target > 1) params.set('page', String(target))
    else params.delete('page')
    const search = params.toString()
    return search ? `${basePath}?${search}` : basePath
  }

  const btnBase = 'inline-flex h-10 w-10 items-center justify-center rounded-xl border text-sm font-medium transition-all'

  return (
    <nav className="flex items-center justify-center gap-2 py-12" aria-label="Pagination">
      {page > 1 && (
        <Link
          href={href(page - 1)}
          className={`${btnBase} border-gray-200 bg-white text-gray-600 shadow-soft hover:border-gray-300 hover:bg-gray-50`}
          rel="prev"
          aria-label="Previous page"
        >
          ←
        </Link>
      )}

      <div className="flex items-center gap-2">
        {pages.map((entry, index) =>
          entry === null ? (
            <span key={`gap-${index}`} className="px-1 text-sm text-gray-400" aria-hidden="true">
              &hellip;
            </span>
          ) : (
            <Link
              key={entry}
              href={href(entry)}
              aria-label={`Page ${entry}`}
              aria-current={entry === page ? 'page' : undefined}
              className={`${btnBase} ${
                entry === page
                  ? 'border-purple-600 bg-purple-600 text-white shadow-md shadow-purple-600/20'
                  : 'border-gray-200 bg-white text-gray-600 shadow-soft hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              {entry}
            </Link>
          )
        )}
      </div>

      {page < totalPages ? (
        <Link
          href={href(page + 1)}
          className={`${btnBase} border-gray-200 bg-white text-gray-600 shadow-soft hover:border-gray-300 hover:bg-gray-50`}
          rel="next"
          aria-label="Next page"
        >
          →
        </Link>
      ) : (
        <span className={`${btnBase} cursor-not-allowed border-gray-100 bg-gray-50 text-gray-300`} aria-hidden="true">
          →
        </span>
      )}
    </nav>
  )
}
