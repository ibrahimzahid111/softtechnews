export default function SearchPanel() {
  return (
    <details className="group relative shrink-0">
      <summary className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-soft transition-colors hover:border-brand-200 hover:text-brand-600 [&::-webkit-details-marker]:hidden" aria-label="Search articles">
        <svg className="h-5 w-5 group-open:hidden" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.2-5.2m0 0A7.5 7.5 0 105.2 5.2a7.5 7.5 0 0010.6 10.6z" />
        </svg>
        <svg className="hidden h-5 w-5 group-open:block" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
        </svg>
      </summary>

      <div className="absolute right-0 top-12 z-50 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
        <form action="/search" method="get" className="flex gap-2">
          <label htmlFor="header-search" className="sr-only">Search topics</label>
          <input id="header-search" name="q" type="search" placeholder="Search topics..." required className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-brand-400 focus:bg-white" />
          <button type="submit" className="rounded-xl bg-brand-600 px-4 text-sm font-bold text-white hover:bg-brand-700">Search</button>
        </form>
      </div>
    </details>
  )
}
