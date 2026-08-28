'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import dynamic from 'next/dynamic'
import Navigation from './Navigation'

const SearchPanel = dynamic(() => import('./SearchPanel'), { ssr: false })

export default function Header() {
  const [hidden, setHidden] = useState(false)
  const lastScrollY = useRef(0)
  const ticking = useRef(false)

  useEffect(() => {
    lastScrollY.current = window.scrollY

    function updateHeader() {
      const currentScrollY = window.scrollY
      const scrollDelta = currentScrollY - lastScrollY.current

      if (currentScrollY <= 16) {
        setHidden(false)
      } else if (Math.abs(scrollDelta) >= 8) {
        setHidden(scrollDelta > 0)
        lastScrollY.current = currentScrollY
      }

      ticking.current = false
    }

    function onScroll() {
      if (ticking.current) return
      ticking.current = true
      window.requestAnimationFrame(updateHeader)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-50 border-b border-slate-100 bg-white/90 backdrop-blur-xl transition-transform duration-200 ${
        hidden ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-4 px-5 sm:px-8 lg:px-12">
        <Link href="/" className="group relative flex shrink-0 items-center gap-2 pr-1 transition-transform duration-300 active:scale-95">
          <Image
            src="/favicon-icon.png"
            alt="SoftTechNews Icon"
            width={34}
            height={34}
            loading="eager"
            className="h-8 w-8 object-contain transition-transform duration-300 group-hover:scale-105"
          />
          <span className="font-[family-name:var(--font-space-grotesk)] whitespace-nowrap text-base sm:text-[1.0625rem] font-extrabold tracking-tight text-slate-900 transition-colors group-hover:text-blue-600">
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
