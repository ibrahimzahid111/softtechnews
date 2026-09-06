import Link from 'next/link'
import Image from 'next/image'
import Navigation from './Navigation'
import SearchPanel from './SearchPanel'

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-4 px-5 sm:px-8 lg:px-12">
        <Link href="/" className="group relative flex shrink-0 items-center gap-2 pr-1 transition-transform duration-300 active:scale-95">
          <Image
            src="/favicon-icon.png"
            alt="SoftTechNews Icon"
            width={34}
            height={34}
            className="h-8 w-8 object-contain transition-transform duration-300 group-hover:scale-105"
          />
          <span className="whitespace-nowrap text-base font-extrabold tracking-tight text-slate-900 transition-colors group-hover:text-blue-600 sm:text-[1.0625rem]">
            Soft<span className="inline-block bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent italic pr-0.5">TechNews</span>
          </span>
        </Link>

        <div className="flex flex-1 justify-center">
          <Navigation />
        </div>

        <SearchPanel />
      </div>
    </header>
  )
}
