import Link from 'next/link'

const TOPICS = [
  { slug: 'artificial-intelligence', name: 'Artificial Intelligence' },
  { slug: 'apps', name: 'Apps' },
  { slug: 'software', name: 'Software' },
  { slug: 'comparisons', name: 'Comparisons' },
] as const

export default function ExploreTopics() {
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm">
      <h3 className="mb-3 flex items-center gap-2 text-lg font-bold text-slate-900">
        <span className="text-xl" aria-hidden="true">📂</span>
        Explore Topics
      </h3>
      <ul className="space-y-3">
        {TOPICS.map((topic) => (
          <li key={topic.slug}>
            <Link
              href={`/category/${topic.slug}`}
              className="flex items-center justify-between rounded-lg px-2 py-1.5 text-sm text-slate-600 transition-colors hover:bg-purple-50 hover:text-purple-700"
            >
              <span>{topic.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
