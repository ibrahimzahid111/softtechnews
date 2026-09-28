'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

const excludedPaths = new Set(['/privacy-policy', '/contact-us', '/disclaimer'])

export default function MonetagScript() {
  const pathname = usePathname()

  useEffect(() => {
    if (excludedPaths.has(pathname)) return

    document
      .querySelectorAll('script[data-zone="288237"], script[src="https://quge5.com/88/tag.min.js"]')
      .forEach((script) => script.remove())

    const existingScript = document.querySelector('script[data-zone="11912576"]')
    if (existingScript) return

    const script = document.createElement('script')
    script.src = 'https://al5sm.com/tag.min.js'
    script.async = true
    script.dataset.zone = '11912576'
    document.head.appendChild(script)

    return () => {
      script.remove()
    }
  }, [pathname])

  return null
}
