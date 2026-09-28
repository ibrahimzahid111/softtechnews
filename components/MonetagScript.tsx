'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

const excludedPaths = new Set(['/privacy-policy', '/contact-us', '/disclaimer'])

export default function MonetagScript() {
  const pathname = usePathname()

  useEffect(() => {
    if (excludedPaths.has(pathname)) return

    document
      .querySelectorAll(
        'script[data-zone="288237"], script[data-zone="11912631"], script[src="https://quge5.com/88/tag.min.js"], script[src="https://n6wxm.com/vignette.min.js"]',
      )
      .forEach((script) => script.remove())

    const scripts = [
      { src: 'https://al5sm.com/tag.min.js', zone: '11912576' },
      { src: 'https://nap5k.com/tag.min.js', zone: '11914786' },
    ]
    const addedScripts: HTMLScriptElement[] = []

    scripts.forEach(({ src, zone }) => {
      if (document.querySelector(`script[data-zone="${zone}"]`)) return

      const script = document.createElement('script')
      script.src = src
      script.async = true
      script.dataset.zone = zone
      document.head.appendChild(script)
      addedScripts.push(script)
    })

    return () => {
      addedScripts.forEach((script) => script.remove())
    }
  }, [pathname])

  return null
}
