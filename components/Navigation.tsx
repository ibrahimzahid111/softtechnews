import Link from 'next/link'
import { NAV_LINKS } from '@/lib/site'

export default function Navigation() {
  return (
    <>
      <nav className="hidden items-center gap-0.5 rounded-2xl border border-slate-200/80 bg-white p-1 shadow-soft lg:flex" aria-label="Main">
        {NAV_LINKS.map((link) => (
          <Link key={link.label} href={link.href} className="whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950">
            {link.label}
          </Link>
        ))}
      </nav>

      <details className="group relative ml-auto lg:hidden">
        <summary className="cursor-pointer list-none rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950 [&::-webkit-details-marker]:hidden" aria-label="Toggle menu">
          <svg className="h-5 w-5 group-open:hidden" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
          </svg>
          <svg className="hidden h-5 w-5 group-open:block" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </summary>

        <nav className="fixed left-0 right-0 top-16 flex flex-col border-b border-slate-200 bg-white px-4 py-3 shadow-xl" aria-label="Mobile">
          {NAV_LINKS.map((link) => (
            <Link key={link.label} href={link.href} className="rounded-xl px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-950">
              {link.label}
            </Link>
          ))}
        </nav>
      </details>
    </>
  )
}
