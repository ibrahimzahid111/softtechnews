import Link from 'next/link'

const TOPICS = [
  { slug: 'artificial-intelligence', name: 'Artificial Intelligence' },
  { slug: 'apps', name: 'Apps' },
  { slug: 'software', name: 'Software' },
  { slug: 'comparisons', name: 'Comparisons' },
] as const

export default function ExploreTopics() {
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm sm:p-5">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900 sm:text-lg">
        <span className="text-base sm:text-xl" aria-hidden="true">📂</span>
        Explore Topics
      </h3>
      {/* Mobile: horizontal scrollable pills */}
      <div className="flex flex-nowrap gap-2 overflow-x-auto [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden">
        {TOPICS.map((topic) => (
          <Link
            key={topic.slug}
            href={`/category/${topic.slug}`}
            className="flex-shrink-0 rounded-full border border-purple-200 bg-purple-50 px-3.5 py-1.5 text-xs font-medium text-purple-700 transition-colors hover:bg-purple-100 hover:text-purple-800"
          >
            {topic.name}
          </Link>
        ))}
      </div>
      {/* Desktop: vertical list */}
      <ul className="hidden space-y-1 lg:block">
        {TOPICS.map((topic) => (
          <li key={topic.slug}>
            <Link
              href={`/category/${topic.slug}`}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-purple-50 hover:text-purple-700"
            >
              {topic.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
